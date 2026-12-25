import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity, AlertTriangle, ChevronRight, Clock3, Database, ExternalLink, GitBranch, Globe2, Languages, Layers3, Radio, RefreshCw, RotateCcw, Search, ShieldAlert, ShieldCheck, UserRound,
} from 'lucide-react';
import api from '../services/api.js';
import { useApp } from '../context/AppContext.jsx';
import { EmptyState, ErrorPanel, LoadingBlock, PageHeader, SourceTypeChip, formatDate, formatTime } from '../components/ui/Primitives.jsx';
import { SOURCE_TYPE_LEGEND } from '../utils/constants.js';

const STAGE_LABEL = { cluster: 'Deduplication cluster', translate: 'Translation & tagging', normalize: 'Normalization' };

export default function GovernancePage() {
  const { currentPersona, personalizationEnabled, setPersonalizationEnabled, resetDataVector } = useApp();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);
  const [sourceQuery, setSourceQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [eventFilter, setEventFilter] = useState('all');
  const [resetState, setResetState] = useState('idle');
  const [resetMessage, setResetMessage] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getGovernance();
      setData(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load, reload]);

  const sources = data?.sources || [];
  const eventOptions = useMemo(() => {
    const map = new Map();
    for (const source of sources) map.set(source.eventId, source.eventTitle);
    return [...map.entries()];
  }, [sources]);

  const filteredSources = useMemo(() => {
    const q = sourceQuery.trim().toLowerCase();
    return sources.filter((source) => {
      if (typeFilter !== 'all' && source.sourceType !== typeFilter) return false;
      if (eventFilter !== 'all' && source.eventId !== eventFilter) return false;
      if (!q) return true;
      return [source.sourceName, source.excerpt, source.originalLanguage, source.dedupClusterId, source.eventTitle].join(' ').toLowerCase().includes(q);
    });
  }, [sources, sourceQuery, typeFilter, eventFilter]);

  const handleResetVector = async () => {
    if (!currentPersona) return;
    if (!window.confirm('Reset the Personal Data Vector to a neutral state? Topics, region affinities, language preferences and interaction signals will be cleared for this persona.')) return;
    setResetState('working');
    setResetMessage(null);
    try {
      await resetDataVector();
      setResetState('done');
      setResetMessage('Personal Data Vector neutralised. Only the persona name, description and relevance weights remain.');
    } catch (err) {
      setResetState('error');
      setResetMessage(err.message);
    }
  };

  const vector = currentPersona?.dataVector || {};

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Transparency, governance & pipeline health"
        title="Show your sources. Own your personalisation."
        subtitle="Every claim in GeoPerspective can be traced to a provenance record, a translation status and a deduplication cluster. Your personalisation signals are visible to you and can be reset at any time."
        actions={
          <button type="button" onClick={() => setReload((n) => n + 1)} className="btn" disabled={loading}>
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Refresh audit
          </button>
        }
      />

      {error && <ErrorPanel message={error} onRetry={() => setReload((n) => n + 1)} />}
      {loading && !data && <LoadingBlock label="Compiling provenance logs and pipeline telemetry…" rows={7} />}

      {data && (
        <>
          <section className="panel overflow-hidden" aria-label="Eight-layer pipeline status">
            <div className="flex flex-col gap-3 border-b border-line px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="eyebrow flex items-center gap-1.5"><Layers3 size={11} /> Pipeline status · 8-layer architecture</p>
                <h2 className="mt-1.5 font-serif text-[22px] font-semibold">From global sources to your screen</h2>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <div>
                  <p className="mono-label">Overall health</p>
                  <p className="mt-0.5 font-mono text-[22px] leading-none text-emerald">{data.stats.overallHealth}%</p>
                </div>
                <div className="h-8 w-px bg-line" />
                <div>
                  <p className="mono-label">Pipeline check</p>
                  <p className="mt-0.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-muted"><span className="h-1.5 w-1.5 animate-blink rounded-full bg-emerald" /> {data.pipeline.filter((l) => l.status === 'operational').length} / {data.pipeline.length} layers operational</p>
                </div>
              </div>
            </div>

            <div className="grid gap-px bg-line sm:grid-cols-2 xl:grid-cols-4">
              {data.pipeline.map((layer) => (
                <div key={layer.key} className="relative bg-surface px-4 py-4">
                  <div className="flex items-start justify-between gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded border border-amber/40 bg-amber/10 font-mono text-[11px] text-amber">{String(layer.order).padStart(2, '0')}</span>
                    <span className={`chip ${layer.status === 'operational' ? 'chip-emerald' : 'chip-amber'}`}><span className={`h-1.5 w-1.5 rounded-full ${layer.status === 'operational' ? 'bg-emerald' : 'bg-amber'}`} /> {layer.status}</span>
                  </div>
                  <h3 className="mt-3 font-serif text-[17px] font-semibold leading-tight">{layer.name}</h3>
                  <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">{layer.description}</p>
                  <p className="mt-3 border-t border-line pt-2.5 font-mono text-[9.5px] leading-snug text-ink/85">{layer.metric}</p>
                  <div className="mt-2 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.07em] text-faint">
                    <span className="flex items-center gap-1"><Clock3 size={10} /> {layer.latencyMs} ms p50</span>
                    <span>{formatTime(layer.lastCheck)} UTC</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="grid grid-cols-2 gap-px overflow-hidden rounded border border-line bg-line sm:grid-cols-4 xl:grid-cols-8" aria-label="Repository statistics">
            {[
              ['Sources', data.stats.sourceCount, Database],
              ['Languages', data.stats.languageCount, Languages],
              ['Dedup clusters', data.stats.dedupClusterCount, GitBranch],
              ['Translated docs', data.stats.translatedCount, Globe2],
              ['Graph nodes', data.stats.graphNodeCount, Activity],
              ['Contradiction flags', data.stats.contradictionCount, ShieldAlert],
              ['Corroborated claims', data.stats.corroboratedClaimCount, ShieldCheck],
              ['Median reliability', data.stats.medianReliability, Radio],
            ].map(([label, value, Icon]) => (
              <div key={label} className="bg-surface px-4 py-3.5">
                <p className="mono-label flex items-center gap-1.5"><Icon size={11} /> {label}</p>
                <p className="mt-1.5 font-mono text-[23px] font-medium leading-none text-ink">{value}</p>
              </div>
            ))}
          </section>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
            <div className="min-w-0 space-y-5">
              <section className="panel overflow-hidden" aria-label="Source provenance register">
                <div className="border-b border-line px-5 py-4">
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                      <p className="eyebrow">Source provenance register</p>
                      <h2 className="mt-1 font-serif text-[21px] font-semibold">Every document, language and dedup cluster</h2>
                    </div>
                    <span className="font-mono text-[10px] text-faint">{filteredSources.length} of {sources.length} records</span>
                  </div>
                  <div className="mt-3.5 grid gap-2 sm:grid-cols-[minmax(0,1fr)_200px_240px]">
                    <div className="relative">
                      <Search size={13} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
                      <input value={sourceQuery} onChange={(event) => setSourceQuery(event.target.value)} placeholder="Search source, excerpt, language, cluster ID…" className="input !pl-8" aria-label="Search provenance sources" />
                    </div>
                    <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} className="select" aria-label="Filter by source type">
                      <option value="all">All source types</option>
                      {SOURCE_TYPE_LEGEND.map((type) => <option key={type} value={type}>{type}</option>)}
                    </select>
                    <select value={eventFilter} onChange={(event) => setEventFilter(event.target.value)} className="select" aria-label="Filter by event">
                      <option value="all">All event clusters</option>
                      {eventOptions.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
                    </select>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[980px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-line bg-paper/50">
                        {['Source & excerpt', 'Event cluster', 'Language / translation', 'Dedup cluster', 'Stance', 'Reliability', 'Published', ''].map((heading) => (
                          <th key={heading} className="whitespace-nowrap px-4 py-2.5 font-mono text-[9px] font-medium uppercase tracking-[0.1em] text-faint">{heading}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {filteredSources.map((source) => (
                        <tr key={source.id} className="align-top transition-colors hover:bg-raised/40">
                          <td className="max-w-[330px] px-4 py-3">
                            <p className="font-serif text-[13.5px] font-semibold leading-snug text-ink">{source.sourceName}</p>
                            <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-muted">{source.excerpt}</p>
                            <div className="mt-1.5"><SourceTypeChip type={source.sourceType} compact /></div>
                          </td>
                          <td className="max-w-[170px] px-4 py-3">
                            <Link to={`/events/${source.eventId}/perspectives`} className="text-[11.5px] leading-snug text-muted hover:text-amber">{source.eventTitle}</Link>
                            <p className="mt-1 font-mono text-[9px] text-faint">{source.clusterId}{source.citationIndex > 0 ? ` · cite ${source.citationIndex}` : ''}</p>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">
                            <p className="text-[11.5px] text-ink">{source.originalLanguage}</p>
                            <p className={`mt-1 font-mono text-[9px] uppercase tracking-[0.06em] ${source.translationStatus === 'original' ? 'text-faint' : 'text-amber'}`}>{source.translationStatus.replace('_', ' ')}</p>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-mono text-[9.5px] text-muted">{source.dedupClusterId}</td>
                          <td className="px-4 py-3">
                            <span className={`chip ${source.stance === 'contradicting' ? 'chip-amber' : source.stance === 'supporting' ? 'chip-emerald' : 'chip-sand'}`}>{source.stance}</span>
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-mono text-[11px] text-ink">{source.reliability}</p>
                            <div className="mt-1.5 h-1 w-14 overflow-hidden rounded bg-line"><div className="h-full bg-amber" style={{ width: `${source.reliability}%` }} /></div>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-mono text-[9.5px] text-muted">{formatDate(source.publishedAt, { day: '2-digit', month: 'short', year: '2-digit' })}</td>
                          <td className="px-4 py-3">
                            <a href={source.url} target="_blank" rel="noreferrer noopener" className="flex h-7 w-7 items-center justify-center rounded border border-line text-faint transition-colors hover:border-amber hover:text-amber" aria-label={`Open source: ${source.sourceName}`}><ExternalLink size={12} /></a>
                          </td>
                        </tr>
                      ))}
                      {filteredSources.length === 0 && (
                        <tr><td colSpan={8} className="px-4 py-10 text-center"><p className="font-serif text-[17px] text-ink">No provenance records match those filters.</p><button type="button" onClick={() => { setSourceQuery(''); setTypeFilter('all'); setEventFilter('all'); }} className="btn btn-sm mt-3">Clear filters</button></td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="panel overflow-hidden" aria-label="Provenance pipeline log">
                <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
                  <div>
                    <p className="eyebrow">Provenance log</p>
                    <h2 className="mt-0.5 font-serif text-[20px] font-semibold">Most recent pipeline events</h2>
                  </div>
                  <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-faint">Newest first</span>
                </div>
                <ol className="divide-y divide-line">
                  {data.provenance.map((entry) => (
                    <li key={`${entry.id}-${entry.timestamp}`} className="flex gap-3.5 px-5 py-3">
                      <span className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full bg-amber" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                          <span className="chip chip-amber">{STAGE_LABEL[entry.stage] || entry.stage}</span>
                          <span className="font-mono text-[9px] uppercase tracking-[0.07em] text-faint">{formatDate(entry.timestamp, { day: '2-digit', month: 'short' })} · {formatTime(entry.timestamp)} UTC</span>
                        </div>
                        <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink/90">{entry.action}</p>
                        <p className="mt-0.5 truncate text-[11px] text-faint">{entry.eventTitle}</p>
                      </div>
                      <span className="shrink-0 font-mono text-[10px] text-muted">rel. {entry.reliability}</span>
                    </li>
                  ))}
                </ol>
              </section>
            </div>

            <aside className="space-y-5">
              <section className="panel overflow-hidden" aria-label="Privacy and Personal Data Vector controls">
                <div className="border-b border-line px-4 py-3.5">
                  <p className="eyebrow flex items-center gap-1.5"><UserRound size={11} /> Privacy &amp; personalisation</p>
                  <h2 className="mt-1.5 font-serif text-[21px] font-semibold">Your Personal Data Vector</h2>
                  <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">Attached to the active persona and stored in MongoDB. It records inferred interests, region affinities, reading depth, language preferences and interaction count — nothing more.</p>
                </div>

                <div className="space-y-4 px-4 py-4">
                  <div>
                    <p className="mono-label">Active persona</p>
                    <p className="mt-1 font-serif text-[17px] font-semibold">{currentPersona?.name || 'No persona selected'}</p>
                    <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.08em] text-faint">{currentPersona?.isPredefined ? 'Predefined lens' : 'Custom persona'} · {personalizationEnabled ? 'personalisation on' : 'personalisation paused'}</p>
                  </div>

                  <dl className="space-y-3 rounded border border-line bg-paper/50 p-3.5">
                    <div>
                      <dt className="mono-label">Topics</dt>
                      <dd className="mt-1.5 flex flex-wrap gap-1.5">{vector.topics?.length ? vector.topics.map((topic) => <span key={topic} className="chip !normal-case">{topic}</span>) : <span className="text-[11.5px] text-faint">None recorded</span>}</dd>
                    </div>
                    <div>
                      <dt className="mono-label">Interests</dt>
                      <dd className="mt-1.5 flex flex-wrap gap-1.5">{vector.interests?.length ? vector.interests.map((item) => <span key={item} className="chip !normal-case">{item}</span>) : <span className="text-[11.5px] text-faint">None recorded</span>}</dd>
                    </div>
                    <div>
                      <dt className="mono-label">News categories</dt>
                      <dd className="mt-1.5 flex flex-wrap gap-1.5">{vector.newsCategories?.length ? vector.newsCategories.map((item) => <span key={item} className="chip !normal-case">{item}</span>) : <span className="text-[11.5px] text-faint">None recorded</span>}</dd>
                    </div>
                    <div>
                      <dt className="mono-label">Content types</dt>
                      <dd className="mt-1.5 flex flex-wrap gap-1.5">{vector.contentTypes?.length ? vector.contentTypes.map((item) => <span key={item} className="chip !normal-case">{item}</span>) : <span className="text-[11.5px] text-faint">None recorded</span>}</dd>
                    </div>
                    <div>
                      <dt className="mono-label">Wants to see</dt>
                      <dd className="mt-1.5 flex flex-wrap gap-1.5">{vector.wants?.length ? vector.wants.map((item) => <span key={item} className="chip !normal-case">{item}</span>) : <span className="text-[11.5px] text-faint">None recorded</span>}</dd>
                    </div>
                    <div>
                      <dt className="mono-label">Region affinities</dt>
                      <dd className="mt-1.5 flex flex-wrap gap-1.5">{vector.regions?.length ? vector.regions.map((region) => <span key={region} className="chip !normal-case">{region}</span>) : <span className="text-[11.5px] text-faint">None recorded</span>}</dd>
                    </div>
                    <div className="grid grid-cols-2 gap-3 border-t border-line pt-3">
                      <div><dt className="mono-label">Reading depth</dt><dd className="mt-1 text-[12px] capitalize text-ink">{vector.readingDepth || 'intermediate'}</dd></div>
                      <div><dt className="mono-label">Interaction signals</dt><dd className="mt-1 font-mono text-[12px] text-ink">{vector.interactionSignals ?? 0}</dd></div>
                    </div>
                    <div className="border-t border-line pt-3">
                      <dt className="mono-label">Preferred languages</dt>
                      <dd className="mt-1.5 flex flex-wrap gap-1.5">{vector.preferredLanguages?.length ? vector.preferredLanguages.map((language) => <span key={language} className="chip !normal-case">{language}</span>) : <span className="text-[11.5px] text-faint">None recorded</span>}</dd>
                    </div>
                  </dl>

                  <div className="flex items-center justify-between rounded border border-line bg-paper/50 px-3 py-2.5">
                    <div>
                      <p className="text-[12px] font-medium text-ink">Apply personalisation</p>
                      <p className="mt-0.5 text-[10.5px] text-faint">When off, feed ranking ignores weights and your vector.</p>
                    </div>
                    <button type="button" role="switch" aria-checked={personalizationEnabled} aria-label="Toggle personalisation" onClick={() => setPersonalizationEnabled(!personalizationEnabled)} className={`relative h-5 w-9 shrink-0 rounded-full border transition-colors ${personalizationEnabled ? 'border-amber bg-amber/20' : 'border-line bg-raised'}`}>
                      <span className={`absolute top-[3px] h-3 w-3 rounded-full transition-all ${personalizationEnabled ? 'left-[19px] bg-amber' : 'left-[3px] bg-faint'}`} />
                    </button>
                  </div>

                  <button type="button" onClick={handleResetVector} disabled={!currentPersona || resetState === 'working'} className="btn btn-danger w-full">
                    <RotateCcw size={13} className={resetState === 'working' ? 'animate-spin' : ''} /> {resetState === 'working' ? 'Resetting vector…' : 'Reset Personal Data Vector'}
                  </button>
                  {resetMessage && <p className={`rounded border px-3 py-2.5 text-[11.5px] leading-relaxed ${resetState === 'error' ? 'border-crimson/40 bg-crimson/10 text-crimson' : 'border-emerald/40 bg-emerald/10 text-emerald'}`} role="status">{resetMessage}</p>}
                  <p className="text-[10.5px] leading-relaxed text-faint">Resetting clears the vector on the active persona immediately. Relevance weights, saved scenarios and the persona itself are preserved; you can change or delete them from the feed’s Prioritisation Engine.</p>
                </div>
              </section>

              <section className="panel overflow-hidden" aria-label="Contradictory information flags">
                <div className="flex items-center justify-between border-b border-line px-4 py-3.5">
                  <div>
                    <p className="eyebrow flex items-center gap-1.5 text-amber"><AlertTriangle size={11} /> Contradictory information flags</p>
                    <h2 className="mt-0.5 font-serif text-[20px] font-semibold">Claims disputed by evidence</h2>
                  </div>
                  <span className="font-mono text-[16px] text-amber">{data.contradictions.length}</span>
                </div>
                <div className="max-h-[520px] divide-y divide-line overflow-y-auto">
                  {data.contradictions.map((item) => (
                    <article key={item.id} className="px-4 py-3.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="chip chip-crimson">{item.country}</span>
                        <span className="chip chip-amber">contradicted</span>
                      </div>
                      <p className="mt-2 font-serif text-[14px] font-medium leading-snug text-ink">“{item.claim}”</p>
                      <Link to={`/events/${item.eventId}/perspectives`} className="mt-1.5 flex items-center gap-1 text-[11px] text-muted hover:text-amber">{item.eventTitle} <ChevronRight size={11} /></Link>
                      {item.evidence.map((ev) => (
                        <a key={ev.id || ev.sourceName} href={ev.url} target="_blank" rel="noreferrer noopener" className="mt-2 block rounded border border-line bg-paper/50 px-2.5 py-2 transition-colors hover:border-amber/50">
                          <span className="flex items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-[0.07em] text-amber"><span className="truncate">{ev.sourceName}</span><ExternalLink size={10} className="shrink-0" /></span>
                          <span className="mt-1 block text-[11px] leading-relaxed text-muted">{ev.excerpt}</span>
                        </a>
                      ))}
                    </article>
                  ))}
                  {data.contradictions.length === 0 && <div className="px-4 py-8 text-center text-[12px] text-faint">No claims are currently flagged as contradicted.</div>}
                </div>
              </section>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
