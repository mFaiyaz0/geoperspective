import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip,
} from 'recharts';
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, Bookmark, BookmarkCheck, CheckCircle2, CircleDot, FlaskConical, Lock, Play, RotateCcw, ShieldAlert, Sparkles,
} from 'lucide-react';
import api from '../services/api.js';
import { useApp } from '../context/AppContext.jsx';
import { EmptyState, ErrorPanel, LoadingBlock, PageHeader, ScoreBar, formatTime } from '../components/ui/Primitives.jsx';
import ArticleScenarios from '../components/article/ArticleScenarios.jsx';

const SHORT_CRITERIA = {
  'Diplomatic Feasibility': 'Diplomatic',
  'Stakeholder Acceptance': 'Acceptance',
  'Conflict De-escalation Potential': 'De-escalation',
  'Economic Viability': 'Economy',
  'Humanitarian Benefit': 'Humanitarian',
  'Environmental Sustainability': 'Environment',
  'Supporting Evidence Strength': 'Evidence',
};

const TONE_CHIP = { diplomatic: 'chip-amber', adaptive: 'chip-emerald', assertive: 'chip-amber' };

function formatParamValue(parameter, value) {
  if (parameter.type === 'toggle') return value ? 'On' : 'Off';
  if (parameter.type === 'select') return parameter.options?.find((option) => option.value === value)?.label || value;
  if (parameter.unit === '$bn' || parameter.unit === '$bn/yr') return `$${value}bn`;
  return `${value}${parameter.unit ? ` ${parameter.unit}` : ''}`;
}

function defaultsFor(scenario) {
  return Object.fromEntries((scenario?.parameters || []).map((p) => [p.key, p.defaultValue]));
}

function EventScenarioPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { events, eventsLoading, eventsError, refreshEvents, currentPersona, toggleSavedScenario } = useApp();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);
  const [selectedScenarioId, setSelectedScenarioId] = useState(null);
  const [paramValues, setParamValues] = useState({});
  const [result, setResult] = useState(null);
  const [simulating, setSimulating] = useState(false);
  const [simError, setSimError] = useState(null);
  const [bookmarkMessage, setBookmarkMessage] = useState(null);
  const requestRef = useRef(0);

  const selectedEvent = useMemo(() => {
    if (!eventId) return events[0] || null;
    return events.find((event) => event.slug === eventId || event.id === eventId) || events[0] || null;
  }, [events, eventId]);

  useEffect(() => {
    if (selectedEvent && eventId !== selectedEvent.slug) navigate(`/scenarios/${selectedEvent.slug}`, { replace: true });
  }, [selectedEvent, eventId, navigate]);

  useEffect(() => {
    if (!selectedEvent) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    setResult(null);
    setData(null);
    api
      .getScenarios(selectedEvent.id)
      .then((res) => {
        if (cancelled) return;
        setData(res);
        setSelectedScenarioId((current) => (res.scenarios.some((s) => s.scenarioId === current) ? current : res.scenarios[0]?.scenarioId || null));
      })
      .catch((err) => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [selectedEvent, reload]);

  const selectedScenario = useMemo(
    () => data?.scenarios.find((scenario) => scenario.scenarioId === selectedScenarioId) || data?.scenarios[0] || null,
    [data, selectedScenarioId]
  );

  const runSimulation = async (scenario, values) => {
    if (!scenario || !selectedEvent) return;
    const requestId = requestRef.current + 1;
    requestRef.current = requestId;
    setSimulating(true);
    setSimError(null);
    try {
      const res = await api.simulate({ eventId: selectedEvent.id, scenarioId: scenario.scenarioId, parameters: values });
      if (requestRef.current === requestId) setResult(res);
    } catch (err) {
      if (requestRef.current === requestId) setSimError(err.message);
    } finally {
      if (requestRef.current === requestId) setSimulating(false);
    }
  };

  useEffect(() => {
    if (!selectedScenario) return;
    const defaults = defaultsFor(selectedScenario);
    setParamValues(defaults);
    setBookmarkMessage(null);
    runSimulation(selectedScenario, defaults);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedScenario?.scenarioId, selectedEvent?.id]);

  const setParam = (key, value) => setParamValues((prev) => ({ ...prev, [key]: value }));
  const dirty = Boolean(result && JSON.stringify(result.inputs) !== JSON.stringify(paramValues));
  const isSaved = Boolean(selectedScenario && currentPersona?.savedScenarios?.includes(selectedScenario._id));

  const onBookmark = async () => {
    if (!selectedScenario || !currentPersona) return;
    try {
      const added = await toggleSavedScenario(selectedScenario._id);
      setBookmarkMessage(added ? 'Saved to persona' : 'Removed from saved scenarios');
      setTimeout(() => setBookmarkMessage(null), 2400);
    } catch (err) {
      setBookmarkMessage(err.message);
    }
  };

  const onSelectEvent = (id) => {
    const event = events.find((item) => item.id === id);
    if (event) navigate(`/scenarios/${event.slug}`);
  };

  const baselineChart = selectedScenario
    ? Object.entries(selectedScenario.criteriaScores || {}).map(([criterion, score]) => ({ criterion, short: SHORT_CRITERIA[criterion] || criterion, baseline: score, simulated: score }))
    : [];

  const radarData = result
    ? result.criteria.map((item) => ({ criterion: item.criterion, short: SHORT_CRITERIA[item.criterion] || item.criterion, baseline: item.baseline, simulated: item.simulated }))
    : baselineChart;

  if (eventsError && !events.length) return <ErrorPanel message={eventsError} onRetry={refreshEvents} />;
  if (eventsLoading && !events.length) return <LoadingBlock label="Loading scenario library…" rows={4} />;
  if (!selectedEvent) return <EmptyState title="No events available" body="Seed the repository to explore intervention scenarios." />;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Scenario & intervention explorer · transparent sensitivity model"
        title="Change the levers. See the pathway move."
        subtitle="Test how diplomatic, economic and security choices shift projected outcomes for each event. Every simulation recalculates from the seeded baseline; it is a structured ‘what-if’ aid, not a prediction."
        actions={
          <>
            <select className="select !w-auto max-w-[340px]" value={selectedEvent.id} onChange={(e) => onSelectEvent(e.target.value)} aria-label="Select event for scenarios">
              {events.map((event) => <option key={event.id} value={event.id}>{event.title}</option>)}
            </select>
            {selectedScenario && (
              <button type="button" onClick={onBookmark} className="btn" disabled={!currentPersona} title={currentPersona ? 'Bookmark scenario on your active persona' : 'Select a persona first'}>
                {isSaved ? <BookmarkCheck size={14} className="text-emerald" /> : <Bookmark size={14} />} {isSaved ? 'Saved' : 'Save scenario'}
              </button>
            )}
          </>
        }
      />

      {error && <ErrorPanel message={error} onRetry={() => setReload((n) => n + 1)} />}
      {loading && !data && <LoadingBlock label="Loading pathways, levers and evaluation criteria…" rows={6} />}
      {bookmarkMessage && <div className="rounded border border-amber/40 bg-amber/10 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.08em] text-amber">{bookmarkMessage}</div>}

      {data && (
        <>
          <section aria-label="Alternative pathways">
            <div className="mb-2 flex items-center justify-between">
              <p className="mono-label">Alternative pathways · {data.scenarios.length} for this event</p>
              <p className="hidden font-mono text-[9px] uppercase tracking-[0.08em] text-faint sm:block">Baseline scores shown before what-if changes</p>
            </div>
            <div className="grid gap-3 lg:grid-cols-3">
              {data.scenarios.map((scenario) => {
                const active = scenario.scenarioId === selectedScenario?.scenarioId;
                const saved = currentPersona?.savedScenarios?.includes(scenario._id);
                return (
                  <button
                    key={scenario.scenarioId}
                    type="button"
                    onClick={() => setSelectedScenarioId(scenario.scenarioId)}
                    aria-pressed={active}
                    className={`relative overflow-hidden rounded border p-4 text-left transition-colors ${active ? 'border-amber bg-amber/[0.06]' : 'border-line bg-surface hover:border-amber/40'}`}
                  >
                    <span className={`absolute inset-x-0 top-0 h-[2px] ${active ? 'bg-amber' : 'bg-transparent'}`} />
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        <span className={`chip ${TONE_CHIP[scenario.tone] || ''}`}>{scenario.tone}</span>
                        <span className="chip">{scenario.horizon}</span>
                      </div>
                      {saved && <BookmarkCheck size={14} className="shrink-0 text-emerald" />}
                    </div>
                    <h2 className={`mt-2.5 font-serif text-[20px] font-semibold leading-tight ${active ? 'text-ink' : 'text-ink/85'}`}>{scenario.title}</h2>
                    <p className="mt-1.5 line-clamp-2 text-[12px] leading-relaxed text-muted">{scenario.summary}</p>
                    <div className="mt-3 flex items-end justify-between gap-3">
                      <div>
                        <p className="mono-label">Baseline feasibility</p>
                        <p className="mt-1 font-mono text-[22px] leading-none text-amber">{Number(scenario.baseFeasibility).toFixed(1)}<span className="text-[10px] text-faint"> / 100</span></p>
                      </div>
                      <div className="w-24"><ScoreBar value={scenario.baseFeasibility} color={active ? 'bg-amber' : 'bg-sand/70'} /></div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {selectedScenario && (
            <div className="grid gap-5 xl:grid-cols-[350px_minmax(0,1fr)]">
              <aside className="panel xl:sticky xl:top-[96px] xl:self-start" aria-label="What-if controls">
                <div className="border-b border-line px-4 py-3.5">
                  <p className="eyebrow flex items-center gap-1.5"><FlaskConical size={11} /> What-if controls</p>
                  <h2 className="mt-1.5 font-serif text-[21px] font-semibold leading-tight">Adjust the hypothetical levers</h2>
                  <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">{selectedScenario.approach}</p>
                </div>

                <div className="space-y-5 px-4 py-4">
                  {selectedScenario.parameters.map((parameter) => (
                    <div key={parameter.key}>
                      <div className="flex items-baseline justify-between gap-2">
                        <label htmlFor={`lever-${parameter.key}`} className="text-[12px] font-medium text-ink">{parameter.label}</label>
                        <span className="shrink-0 font-mono text-[10.5px] text-amber">{formatParamValue(parameter, paramValues[parameter.key] ?? parameter.defaultValue)}</span>
                      </div>

                      {parameter.type === 'slider' && (
                        <>
                          <input
                            id={`lever-${parameter.key}`}
                            type="range"
                            min={parameter.min}
                            max={parameter.max}
                            step={parameter.step}
                            value={paramValues[parameter.key] ?? parameter.defaultValue}
                            onChange={(event) => setParam(parameter.key, Number(event.target.value))}
                            className="mt-2.5 w-full"
                          />
                          <div className="mt-1 flex justify-between font-mono text-[9px] text-faint">
                            <span>{parameter.min}{parameter.unit === '%' ? '%' : ` ${parameter.unit || ''}`}</span>
                            <span>default {parameter.defaultValue}</span>
                            <span>{parameter.max}{parameter.unit === '%' ? '%' : ` ${parameter.unit || ''}`}</span>
                          </div>
                        </>
                      )}

                      {parameter.type === 'toggle' && (
                        <button
                          id={`lever-${parameter.key}`}
                          type="button"
                          role="switch"
                          aria-checked={Boolean(paramValues[parameter.key] ?? parameter.defaultValue)}
                          onClick={() => setParam(parameter.key, !(paramValues[parameter.key] ?? parameter.defaultValue))}
                          className={`mt-2.5 flex w-full items-center justify-between rounded border px-3 py-2.5 text-left transition-colors ${(paramValues[parameter.key] ?? parameter.defaultValue) ? 'border-amber/60 bg-amber/10' : 'border-line bg-paper/50'}`}
                        >
                          <span className="text-[12px] text-ink">{(paramValues[parameter.key] ?? parameter.defaultValue) ? 'Enabled' : 'Disabled'}</span>
                          <span className={`relative h-5 w-9 rounded-full border ${(paramValues[parameter.key] ?? parameter.defaultValue) ? 'border-amber bg-amber/25' : 'border-line bg-raised'}`}>
                            <span className={`absolute top-[3px] h-3 w-3 rounded-full transition-all ${(paramValues[parameter.key] ?? parameter.defaultValue) ? 'left-[19px] bg-amber' : 'left-[3px] bg-faint'}`} />
                          </span>
                        </button>
                      )}

                      {parameter.type === 'select' && (
                        <select id={`lever-${parameter.key}`} className="select mt-2.5" value={paramValues[parameter.key] ?? parameter.defaultValue} onChange={(event) => setParam(parameter.key, event.target.value)}>
                          {parameter.options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                        </select>
                      )}

                      <p className="mt-1.5 text-[10.5px] leading-snug text-faint">{parameter.description}</p>
                    </div>
                  ))}
                </div>

                <div className="space-y-2.5 border-t border-line px-4 py-4">
                  {simError && <p className="rounded border border-crimson/40 bg-crimson/10 px-3 py-2 text-[11.5px] text-crimson" role="alert">{simError}</p>}
                  {dirty && (
                    <p className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.08em] text-amber">
                      <CircleDot size={11} /> Unapplied changes — recalculate to update the pathway
                    </p>
                  )}
                  <div className="flex gap-2">
                    <button type="button" onClick={() => runSimulation(selectedScenario, paramValues)} disabled={simulating} className="btn btn-primary flex-1">
                      <Play size={13} className={simulating ? 'animate-pulse' : ''} /> {simulating ? 'Simulating…' : 'Recalculate pathway'}
                    </button>
                    <button type="button" onClick={() => { const defaults = defaultsFor(selectedScenario); setParamValues(defaults); runSimulation(selectedScenario, defaults); }} disabled={simulating} className="btn" title="Reset levers to baseline defaults">
                      <RotateCcw size={13} />
                    </button>
                  </div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.07em] text-faint">
                    {result?.simulatedAt ? `Last run ${formatTime(result.simulatedAt)} · ${result.appliedChanges.length} lever${result.appliedChanges.length === 1 ? '' : 's'} changed` : 'Awaiting simulation'}
                  </p>
                </div>
              </aside>

              <div className="min-w-0 space-y-5">
                <AnimatePresence mode="wait">
                  {result && !dirty && (
                    <motion.section key={`${result.scenario.scenarioId}-${result.simulatedAt}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="panel overflow-hidden">
                      <div className="flex flex-col gap-4 border-b border-line px-5 py-4 lg:flex-row lg:items-start lg:justify-between">
                        <div className="min-w-0">
                          <p className="eyebrow">Simulated pathway · {result.scenario.horizon}</p>
                          <h2 className="mt-1.5 font-serif text-[25px] font-semibold leading-tight">{selectedScenario.title}</h2>
                          <p className="mt-2 max-w-3xl text-[12.5px] leading-relaxed text-muted">{selectedScenario.summary}</p>
                        </div>
                        <div className="flex shrink-0 items-end gap-5">
                          <div>
                            <p className="mono-label">Feasibility now</p>
                            <p className="mt-1 font-mono text-[34px] font-medium leading-none text-amber">{result.overallFeasibility.toFixed(1)}</p>
                            <p className="mt-1 font-mono text-[9.5px] text-faint">baseline {result.baselineFeasibility.toFixed(1)} · Δ {(result.overallFeasibility - result.baselineFeasibility >= 0 ? '+' : '') + (result.overallFeasibility - result.baselineFeasibility).toFixed(1)}</p>
                          </div>
                          <span className={`chip ${result.riskLevel === 'High' ? 'chip-crimson' : result.riskLevel === 'Moderate' ? 'chip-amber' : 'chip-emerald'}`}>
                            <ShieldAlert size={11} /> {result.riskLevel} risk
                          </span>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5 bg-raised/60 px-5 py-3">
                        <Sparkles size={14} className="mt-0.5 shrink-0 text-amber" />
                        <p className="text-[12.5px] leading-relaxed text-ink/90"><span className="font-semibold">Net assessment.</span> {result.assessment}</p>
                      </div>
                    </motion.section>
                  )}
                </AnimatePresence>

                {(simulating || dirty) && (
                  <div className="panel flex items-center gap-3 px-5 py-4">
                    <span className="h-1.5 w-1.5 animate-blink rounded-full bg-amber" />
                    <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-faint">{simulating ? 'Recalculating outcomes and pathway gates…' : 'Showing the last simulated pathway. Recalculate to apply your lever changes.'}</p>
                  </div>
                )}

                {result && (
                  <>
                    <section className="panel overflow-hidden">
                      <div className="flex items-center justify-between border-b border-line px-5 py-3">
                        <div>
                          <p className="eyebrow">Potential outcome pathways</p>
                          <h3 className="mt-0.5 font-serif text-[19px] font-semibold">Baseline vs simulated</h3>
                        </div>
                        <span className="hidden font-mono text-[9px] uppercase tracking-[0.08em] text-faint sm:block">bar = position within plausible range</span>
                      </div>
                      <div className="grid gap-px bg-line sm:grid-cols-2">
                        {result.outcomes.map((outcome) => {
                          const range = outcome.max - outcome.min || 1;
                          const basePct = ((outcome.baseline - outcome.min) / range) * 100;
                          const simPct = ((outcome.simulated - outcome.min) / range) * 100;
                          const Icon = outcome.delta === 0 ? ArrowRight : outcome.delta > 0 ? ArrowUpRight : ArrowDownRight;
                          const tone = outcome.delta === 0 ? 'text-faint' : outcome.improved ? 'text-emerald' : 'text-crimson';
                          return (
                            <div key={outcome.key} className="bg-surface px-5 py-4">
                              <div className="flex items-start justify-between gap-3">
                                <div>
                                  <p className="text-[12.5px] font-medium text-ink">{outcome.label}</p>
                                  <p className="mt-0.5 text-[10.5px] leading-snug text-faint">{outcome.description}</p>
                                </div>
                                <span className={`chip shrink-0 ${outcome.delta === 0 ? '' : outcome.improved ? 'chip-emerald' : 'chip-crimson'}`} title={outcome.improved ? 'Improvement vs baseline' : outcome.delta === 0 ? 'No change' : 'Worse than baseline'}>
                                  <Icon size={11} /> {outcome.changeLabel}
                                </span>
                              </div>
                              <div className="mt-3 flex items-baseline gap-2">
                                <span className="font-mono text-[28px] font-medium leading-none text-ink">{outcome.simulated}</span>
                                <span className="font-mono text-[10px] text-faint">{outcome.unit === '$bn' ? 'bn' : outcome.unit}</span>
                                <span className="ml-auto font-mono text-[9.5px] text-faint">baseline {outcome.baseline} · range {outcome.min}–{outcome.max} · better {outcome.better}</span>
                              </div>
                              <div className="mt-3 space-y-2">
                                <div>
                                  <div className="mb-1 flex justify-between font-mono text-[8px] uppercase tracking-[0.08em] text-faint"><span>Baseline</span><span>{outcome.baseline}</span></div>
                                  <ScoreBar value={basePct} color="bg-sand/60" height="h-1" />
                                </div>
                                <div>
                                  <div className="mb-1 flex justify-between font-mono text-[8px] uppercase tracking-[0.08em] text-amber"><span>Simulated</span><span>{outcome.simulated}</span></div>
                                  <ScoreBar value={simPct} color={outcome.delta === 0 ? 'bg-amber' : outcome.improved ? 'bg-emerald' : 'bg-crimson'} height="h-1.5" />
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </section>

                    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
                      <section className="panel overflow-hidden">
                        <div className="border-b border-line px-5 py-3">
                          <p className="eyebrow">Multi-criteria evaluation matrix</p>
                          <h3 className="mt-0.5 font-serif text-[19px] font-semibold">Seven tests of a viable pathway</h3>
                        </div>
                        <div className="px-2 pb-2 pt-4">
                          <div className="h-[285px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                              <RadarChart data={radarData} outerRadius="68%">
                                <PolarGrid stroke="rgb(var(--line))" />
                                <PolarAngleAxis dataKey="short" tick={{ fill: 'rgb(var(--muted))', fontSize: 9.5, fontFamily: 'JetBrains Mono' }} />
                                <PolarRadiusAxis angle={90} domain={[0, 100]} tickCount={5} tick={{ fill: 'rgb(var(--faint))', fontSize: 8 }} axisLine={false} />
                                <Radar name="Baseline" dataKey="baseline" stroke="#9B9292" fill="#9B9292" fillOpacity={0.12} strokeWidth={1.4} strokeDasharray="4 3" />
                                <Radar name="Simulated" dataKey="simulated" stroke="#CD2529" fill="#CD2529" fillOpacity={0.18} strokeWidth={1.9} />
                                <Tooltip contentStyle={{ background: '#0F1623', border: '1px solid #1E293B', borderRadius: 4, fontSize: 11, color: '#E2E8F0' }} labelStyle={{ color: '#94A3B8', fontSize: 10 }} itemStyle={{ color: '#E2E8F0' }} />
                              </RadarChart>
                            </ResponsiveContainer>
                          </div>
                          <div className="flex items-center justify-center gap-5 pb-2 font-mono text-[9px] uppercase tracking-[0.08em] text-faint">
                            <span className="flex items-center gap-1.5"><span className="inline-block h-0.5 w-5 border-t border-dashed border-sand" /> Baseline</span>
                            <span className="flex items-center gap-1.5"><span className="inline-block h-0.5 w-5 bg-amber" /> Simulated</span>
                          </div>
                        </div>
                        <div className="border-t border-line px-5 py-4">
                          <p className="mono-label mb-2.5">Baseline comparison across pathways</p>
                          <div className="space-y-2.5">
                            {data.scenarios.map((scenario) => (
                              <div key={scenario.scenarioId} className="flex items-center gap-3">
                                <span className={`w-[46%] truncate text-[11px] ${scenario.scenarioId === selectedScenario.scenarioId ? 'font-medium text-amber' : 'text-muted'}`} title={scenario.title}>{scenario.title}</span>
                                <div className="flex-1"><ScoreBar value={scenario.baseFeasibility} color={scenario.scenarioId === selectedScenario.scenarioId ? 'bg-amber' : 'bg-sand/60'} /></div>
                                <span className="w-9 text-right font-mono text-[10px] text-ink">{Number(scenario.baseFeasibility).toFixed(1)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </section>

                      <section className="panel overflow-hidden">
                        <div className="border-b border-line px-5 py-3">
                          <p className="eyebrow">Criterion-by-criterion scores</p>
                          <h3 className="mt-0.5 font-serif text-[19px] font-semibold">Where the lever moves the needle</h3>
                        </div>
                        <div className="divide-y divide-line">
                          {result.criteria.map((item) => {
                            const tone = item.delta > 0.05 ? 'text-emerald' : item.delta < -0.05 ? 'text-crimson' : 'text-faint';
                            return (
                              <div key={item.criterion} className="px-5 py-3">
                                <div className="flex items-center justify-between gap-3">
                                  <p className="text-[12px] font-medium text-ink">{item.criterion}</p>
                                  <p className="shrink-0 font-mono text-[11px] text-ink">{item.baseline} <span className="text-faint">→</span> {item.simulated} <span className={`ml-1 text-[10px] ${tone}`}>{item.delta > 0 ? '+' : ''}{item.delta}</span></p>
                                </div>
                                <div className="relative mt-2">
                                  <ScoreBar value={item.simulated} color={item.delta > 0.05 ? 'bg-emerald' : item.delta < -0.05 ? 'bg-crimson' : 'bg-amber'} />
                                  <span className="absolute top-[-3px] h-[7px] w-px bg-sand" style={{ left: `${Math.max(0, Math.min(100, item.baseline))}%` }} title={`Baseline ${item.baseline}`} />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        <div className="border-t border-line px-5 py-3">
                          <p className="font-mono text-[9px] leading-relaxed text-faint">Criterion scores are bounded 0–100. Baseline is each pathway’s seeded evaluation; sensitivity coefficients are directional assumptions and should be read as analytical judgements, not measured elasticities.</p>
                        </div>
                      </section>
                    </div>

                    <section className="panel overflow-hidden">
                      <div className="flex items-center justify-between border-b border-line px-5 py-3">
                        <div>
                          <p className="eyebrow">Pathway &amp; prerequisite dependencies</p>
                          <h3 className="mt-0.5 font-serif text-[19px] font-semibold">What must happen, and in what order</h3>
                        </div>
                        <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-faint">{result.pathway.filter((s) => s.status === 'ready').length} / {result.pathway.length} steps ready</span>
                      </div>
                      <ol className="divide-y divide-line">
                        {result.pathway.map((step) => {
                          const ready = step.status === 'ready';
                          const prereqText = (step.prerequisites || []).map((order) => `Step ${order}`).join(', ');
                          return (
                            <li key={`${step.order}-${step.title}`} className={`flex gap-4 px-5 py-4 ${ready ? '' : 'bg-paper/40'}`}>
                              <div className="flex w-8 shrink-0 flex-col items-center">
                                <span className={`flex h-7 w-7 items-center justify-center rounded-full border font-mono text-[10px] ${ready ? 'border-amber/60 bg-amber/10 text-amber' : 'border-line bg-raised text-faint'}`}>{String(step.order).padStart(2, '0')}</span>
                                {step.order < result.pathway.length && <span className="mt-1.5 h-full w-px flex-1 bg-line" />}
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <h4 className={`font-serif text-[17px] font-semibold leading-snug ${ready ? 'text-ink' : 'text-muted'}`}>{step.title}</h4>
                                  <span className={`chip ${ready ? 'chip-emerald' : 'chip-amber'}`}>
                                    {ready ? <CheckCircle2 size={11} /> : <Lock size={10} />} {ready ? 'Ready' : 'Locked'}
                                  </span>
                                </div>
                                <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">{step.description}</p>
                                <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[9px] uppercase tracking-[0.07em] text-faint">
                                  <span>Timeframe: {step.timeframe || '—'}</span>
                                  <span>Prerequisites: {prereqText || 'None'}</span>
                                  {!ready && !step.ownGateMet && <span className="text-amber">Gate not met by current levers</span>}
                                  {!ready && !step.prerequisitesMet && <span className="text-amber">Waiting on an earlier step</span>}
                                  {step.nodeId && (
                                    <Link to={`/graph?event=${selectedEvent.id}&node=${step.nodeId}`} className="flex items-center gap-1 text-amber hover:underline">Inspect graph node <ArrowRight size={10} /></Link>
                                  )}
                                </div>
                              </div>
                            </li>
                          );
                        })}
                      </ol>
                    </section>
                  </>
                )}

                {!result && simulating && <LoadingBlock label="Running the sensitivity model for this pathway…" rows={5} />}
                {!result && !simulating && simError && <ErrorPanel title="Simulation failed" message={simError} onRetry={() => runSimulation(selectedScenario, paramValues)} />}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function ScenarioPage() {
  const [searchParams] = useSearchParams();
  const articleUrl = searchParams.get('article');
  if (articleUrl) return <ArticleScenarios url={articleUrl} />;
  return <EventScenarioPage />;
}
