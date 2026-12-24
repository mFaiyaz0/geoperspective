import { listScenarios, simulateScenario } from '../services/scenarioService.js';

export async function listScenariosForEvent(req, res) {
  const result = await listScenarios(req.params.eventId);
  res.json(result);
}

export async function simulate(req, res) {
  const { eventId, eventSlug, scenarioId, parameters } = req.body || {};
  if (!eventId && !eventSlug) {
    const error = new Error('eventId or eventSlug is required.');
    error.status = 400;
    throw error;
  }
  if (parameters !== undefined && (typeof parameters !== 'object' || parameters === null || Array.isArray(parameters))) {
    const error = new Error('parameters must be an object of lever values.');
    error.status = 400;
    throw error;
  }
  const result = await simulateScenario({ eventId, eventSlug, scenarioId, parameters: parameters || {} });
  res.json(result);
}
