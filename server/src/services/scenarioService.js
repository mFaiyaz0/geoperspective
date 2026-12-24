import Scenario from '../models/Scenario.js';
import { resolveEvent, createHttpError } from './eventService.js';
import { MCE_CRITERIA } from '../utils/schemaOptions.js';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const round1 = (value) => Math.round(value * 10) / 10;

export function getScenarioBaseline(scenario) {
  const scores = MCE_CRITERIA.map((criterion) => Number(scenario.criteriaScores?.[criterion] ?? 0));
  return round1(scores.reduce((a, b) => a + b, 0) / MCE_CRITERIA.length);
}

export async function listScenarios(eventIdOrSlug) {
  const event = await resolveEvent(eventIdOrSlug);
  const scenarios = await Scenario.find({ event: event._id }).sort({ baseFeasibility: -1 }).lean();
  return {
    event: {
      id: event._id,
      slug: event.slug,
      title: event.title,
      subtitle: event.subtitle,
      clusterId: event.clusterId,
    },
    scenarios: scenarios.map((scenario) => ({
      ...scenario,
      id: scenario._id,
      baseFeasibility: getScenarioBaseline(scenario),
    })),
  };
}

function coerceParameter(parameter, raw) {
  if (parameter.type === 'toggle') {
    if (typeof raw === 'boolean') return raw;
    return raw === 'true' || raw === 1 || raw === '1';
  }
  if (parameter.type === 'slider') {
    const numeric = Number(raw);
    if (!Number.isFinite(numeric)) return Number(parameter.defaultValue);
    return clamp(numeric, parameter.min, parameter.max);
  }
  if (parameter.type === 'select') {
    const exists = (parameter.options || []).some((option) => option.value === raw);
    return exists ? raw : parameter.defaultValue;
  }
  return raw;
}

function normalizedDelta(parameter, value) {
  if (parameter.type === 'slider') {
    const range = parameter.max - parameter.min;
    if (!range) return 0;
    return (value - Number(parameter.defaultValue)) / range;
  }
  if (parameter.type === 'toggle') {
    return (value ? 1 : 0) - (parameter.defaultValue ? 1 : 0);
  }
  if (parameter.type === 'select') {
    const selected = (parameter.options || []).find((option) => option.value === value);
    const baseline = (parameter.options || []).find((option) => option.value === parameter.defaultValue);
    return (selected?.effect || 0) - (baseline?.effect || 0);
  }
  return 0;
}

function gateMet(gate, values) {
  if (!gate || !gate.parameter) return true;
  const actual = values[gate.parameter];
  switch (gate.operator) {
    case 'gte':
      return Number(actual) >= Number(gate.value);
    case 'lte':
      return Number(actual) <= Number(gate.value);
    case 'eq':
      return String(actual) === String(gate.value);
    case 'truthy':
      return Boolean(actual);
    case 'falsy':
      return !actual;
    default:
      return true;
  }
}

function evaluatePathway(scenario, values) {
  const steps = [...(scenario.pathway || [])].sort((a, b) => a.order - b.order);
  const statusByOrder = new Map();

  return steps.map((step) => {
    const ownGate = gateMet(step.gate, values);
    const prerequisitesReady = (step.prerequisites || []).every((order) => statusByOrder.get(order) === 'ready');
    const status = ownGate && prerequisitesReady ? 'ready' : 'locked';
    statusByOrder.set(step.order, status);
    return { ...step, status, ownGateMet: ownGate, prerequisitesMet: prerequisitesReady };
  });
}

export async function simulateScenario({ eventId, eventSlug, scenarioId, parameters = {} }) {
  const event = await resolveEvent(eventId || eventSlug);
  if (!event) throw createHttpError(404, 'Event not found.');

  let scenario = null;
  if (scenarioId) {
    scenario = await Scenario.findOne(
      mongooseIdQuery(scenarioId) ? { _id: scenarioId, event: event._id } : { scenarioId, event: event._id }
    ).lean();
  } else {
    scenario = await Scenario.findOne({ event: event._id }).sort({ baseFeasibility: -1 }).lean();
  }
  if (!scenario) throw createHttpError(404, 'Scenario not found for this event.');

  const values = {};
  const defaults = {};
  const deltas = {};

  for (const parameter of scenario.parameters) {
    const fallback = coerceParameter(parameter, parameter.defaultValue);
    const provided = parameters && Object.prototype.hasOwnProperty.call(parameters, parameter.key);
    const current = provided ? coerceParameter(parameter, parameters[parameter.key]) : fallback;
    values[parameter.key] = current;
    defaults[parameter.key] = fallback;
    deltas[parameter.key] = normalizedDelta(parameter, current);
  }

  const outcomes = scenario.outcomes.map((outcome) => {
    const shift = Object.entries(outcome.sensitivity || {}).reduce(
      (sum, [key, coefficient]) => sum + Number(coefficient) * (deltas[key] || 0),
      0
    );
    const simulated = round1(clamp(outcome.baseline + shift, outcome.min, outcome.max));
    const delta = round1(simulated - outcome.baseline);
    const improved = outcome.better === 'higher' ? delta > 0.05 : delta < -0.05;
    return {
      ...outcome,
      id: outcome._id,
      simulated,
      delta,
      improved,
      changeLabel: delta === 0 ? 'No change' : delta > 0 ? `+${delta}${outcome.unit === '%' ? ' pts' : ''}` : `${delta}${outcome.unit === '%' ? ' pts' : ''}`,
    };
  });

  const criteria = MCE_CRITERIA.map((criterion) => {
    const baseline = Number(scenario.criteriaScores?.[criterion] ?? 0);
    const sensitivity = scenario.criteriaSensitivity?.[criterion] || {};
    const shift = Object.entries(sensitivity).reduce((sum, [key, coefficient]) => sum + Number(coefficient) * (deltas[key] || 0), 0);
    const simulated = round1(clamp(baseline + shift, 0, 100));
    return { criterion, baseline, simulated, delta: round1(simulated - baseline) };
  });

  const avg = (items, key) => round1(items.reduce((sum, item) => sum + item[key], 0) / items.length);
  const overallFeasibility = avg(criteria, 'simulated');
  const baselineFeasibility = avg(criteria, 'baseline');
  const deescalation = criteria.find((c) => c.criterion === 'Conflict De-escalation Potential')?.simulated ?? 50;
  const riskLevel = deescalation < 45 ? 'High' : deescalation < 68 ? 'Moderate' : 'Low';

  let assessment;
  if (overallFeasibility >= 74) assessment = 'Strongly viable. The selected levers clear most diplomatic, humanitarian and economic tests.';
  else if (overallFeasibility >= 60) assessment = 'Conditionally viable. Progress depends on sustaining the levers that are currently dragging scores down.';
  else if (overallFeasibility >= 45) assessment = 'Fragile. The pathway needs a stronger prerequisite or third-party guarantee before it can scale.';
  else assessment = 'Unlikely in its current form. The chosen settings intensify constraints across several criteria.';

  const pathway = evaluatePathway(scenario, values);
  const appliedChanges = scenario.parameters
    .filter((p) => JSON.stringify(values[p.key]) !== JSON.stringify(defaults[p.key]))
    .map((p) => ({ key: p.key, label: p.label, from: defaults[p.key], to: values[p.key] }));

  return {
    event: { id: event._id, slug: event.slug, title: event.title },
    scenario: { id: scenario._id, scenarioId: scenario.scenarioId, title: scenario.title, horizon: scenario.horizon },
    inputs: values,
    defaults,
    outcomes: outcomes.map(({ sensitivity, _id, ...outcome }) => outcome),
    criteria,
    overallFeasibility,
    baselineFeasibility,
    riskLevel,
    assessment,
    pathway,
    appliedChanges,
    simulatedAt: new Date().toISOString(),
  };
}

function mongooseIdQuery(value) {
  return typeof value === 'string' && /^[a-f\d]{24}$/i.test(value);
}
