import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeftRight, Check, CircleAlert, ExternalLink, GitCompareArrows, Info } from 'lucide-react';
import api from '../services/api.js';
import { useApp } from '../context/AppContext.jsx';
import { CitationDrawer, EmptyState, ErrorPanel, LoadingBlock, PageHeader, SourceTypeChip, formatDate } from '../components/ui/Primitives.jsx';
import { SOURCE_TYPE_LEGEND } from '../utils/constants.js';
import ArticlePerspectives from '../components/article/ArticlePerspectives.jsx';

function EventPerspectivesPage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { events, eventsLoading, eventsError, refreshEvents } = useApp();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [focusDiff, setFocusDiff] = useState(true);
  const [citation, setCitation] = useState(null);
  const [reload, setReload] = useState(0);

  const selected = useMemo(() => {
    const requested = slug || searchParams.get('event');
    if (!requested) return events[0] || null;
    return events.find((event) => event.slug === requested || event.id === requested) || events[0] || null;
  }, [events, slug, searchParams]);

  useEffect(() => {
    if (!selected) return;
    if (slug !== selected.slug) navigate(`/events/${selected.slug}/perspectives`, { replace: true });
  }, [selected, slug, navigate]);

  useEffect(() => {
    if (!selected) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    api
      .getPerspectives(selected.id)
      .then((res) => { if (!cancelled) setData(res); })
      .catch((err) => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [selected, reload]);

  const onSelectEvent = (id) => {
    const event = events.find((item) => item.id === id);
    if (event) navigate(`/events/${event.slug}/perspectives`);
  };

  if (eventsError && !events.length) return <ErrorPanel message={eventsError} onRetry={refreshEvents} />;
  if (eventsLoading && !events.length) return <LoadingBlock label="Loading event clusters…" rows={5} />;
  if (!selected) return <EmptyState title="No events available" body="Seed the database and return to compare country perspectives." />;

  const perspectives = data?.perspectives || [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Multi-country perspective comparison"
        title="One event. Five ecosystems. No shared script."
        subtitle="Compare how India, the United States, China, Russia and the European Union frame the same facts — and where their claims agree, diverge or directly contradict the evidence."
        actions={
          <>
            <select className="select !w-auto max-w-[340px]" value={selected.id} onChange={(event) => onSelectEvent(event.target.value)} aria-label="Select geopolitical event">
              {events.map((event) => <option key={event.id} value={event.id}>{event.title}</option>)}
            </select>
            <button type="button" onClick={() => setFocusDiff((v) => !v)} className={`btn ${focusDiff ? 'btn-primary' : ''}`} aria-pressed={focusDiff}>
              <GitCompareArrows size={14} /> Focus diff {focusDiff ? 'on' : 'off'}
            </button>
          </>
        }
      />

      {error && <ErrorPanel message={error} onRetry={() => setReload((n) => n + 1)} />}
      {loading && !data && <LoadingBlock label="Aligning five country desks against the evidence…" rows={6} />}

      {data && (
        <>
          <section className="panel overflow-hidden">
            <div className="flex flex-col gap-4 border-b border-line px-5 py-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="min-w-0">
                <p className="eyebrow">Event under comparison · {data.event.clusterId}</p>
                <h2 className="mt-1.5 max-w-4xl font-serif text-[22px] font-semibold leading-snug">{data.event.title}</h2>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {data.event.regionTags.map((tag) => <span key={tag} className="chip">{tag}</span>)}
                  <span className="chip chip-amber">confidence {data.event.confidenceScore}</span>
                  <span className="font-mono text-[10px] text-faint">{formatDate(data.event.eventDate)}</span>
                </div>
              </div>
              <div className="shrink-0 lg:max-w-[300px]">
                <p className="mono-label">Stance spectrum</p>
                <div className="relative mt-5 h-1 w-full rounded bg-line">
                  <span className="absolute left-1/2 top-[-4px] h-3 w-px bg-faint" />
                  {perspectives.map((p) => {
                    const left = ((2 - p.stance) / 4) * 100;
                    return (
                      <span key={p.country} className="absolute top-[-16px] flex -translate-x-1/2 flex-col items-center" style={{ left: `${left}%` }} title={`${p.country}: ${p.stanceLabel}`}>
                        <span className={`font-mono text-[8.5px] ${p.alignment === 'dissent' ? 'text-amber' : p.alignment === 'consensus' ? 'text-emerald' : 'text-muted'}`}>{p.country}</span>
                        <span className={`mt-[7px] h-2 w-2 -translate-y-1/2 rotate-45 border ${p.alignment === 'dissent' ? 'border-amber bg-amber' : p.alignment === 'consensus' ? 'border-emerald bg-emerald' : 'border-sand bg-paper'}`} />
                      </span>
                    );
                  })}
                </div>
                <div className="mt-2.5 flex justify-between font-mono text-[8.5px] uppercase tracking-[0.08em] text-faint">
                  <span>← Sovereignty-first</span><span>Rules-first →</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-line bg-paper/40 px-5 py-2.5">
              <span className="mono-label flex items-center gap-1.5"><Info size={11} /> Source types</span>
              {SOURCE_TYPE_LEGEND.map((type) => <SourceTypeChip key={type} type={type} compact />)}
            </div>

            <div className="flex flex-col gap-2 border-b border-line px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-emerald">
                {focusDiff ? 'Focus diff active' : 'Full matrix active'} · consensus: {data.consensus.alignedCountries.join(', ') || 'none'} · dissent: {data.consensus.dissentingCountries.join(', ') || 'none'}
              </p>
              {focusDiff && (
                <div className="flex flex-wrap items-center gap-3 text-[10px] text-muted">
                  <span className="flex items-center gap-1.5"><span className="inline-block h-2 w-2 border-l-2 border-emerald bg-emerald/10" /> Aligned with centre</span>
                  <span className="flex items-center gap-1.5"><span className="inline-block h-2 w-2 border-l-2 border-amber bg-amber/10" /> Divergent framing</span>
                  <span className="flex items-center gap-1.5"><span className="inline-block h-2 w-2 border-l-2 border-crimson bg-crimson/10" /> Contradicted claim</span>
                </div>
              )}
            </div>
          </section>

          <div className="overflow-x-auto pb-2">
            <div className={`grid min-w-[1180px] grid-cols-5 gap-px overflow-hidden rounded border border-line bg-line ${focusDiff ? 'focus-diff' : ''}`}>
              {perspectives.map((p) => (
                <motion.article key={p.country} layout className="perspective-col flex min-w-0 flex-col bg-surface" data-align={p.alignment}>
                  <header className="border-b border-line bg-paper/50 px-4 py-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="eyebrow">{p.edition}</p>
                        <h3 className="mt-1.5 font-serif text-[25px] font-bold leading-none">{p.countryName}</h3>
                      </div>
                      <span className={`chip ${p.alignment === 'dissent' ? 'chip-amber' : p.alignment === 'consensus' ? 'chip-emerald' : 'chip-sand'}`} title="Alignment with the five-ecosystem centre">
                        {p.alignment === 'dissent' ? 'Divergent' : p.alignment === 'consensus' ? 'Centre' : 'Leaning'}
                      </span>
                    </div>
                    <p className="mt-3 flex min-h-[34px] items-start gap-1.5 font-serif text-[14px] font-semibold leading-snug text-ink">
                      <ArrowLeftRight size={13} className="mt-1 shrink-0 text-amber" /> {p.stanceLabel}
                    </p>
                    <div className="mt-3"><SourceTypeChip type={p.primarySourceType} /></div>
                  </header>

                  <div className="narrative-cell border-b border-line px-4 py-4 transition-colors">
                    <p className="mono-label">Core narrative / framing</p>
                    <p className="mt-2 font-serif text-[16px] leading-[1.65] text-ink/90">{p.coreNarrative}</p>
                  </div>

                  <div className="border-b border-line px-4 py-4">
                    <p className="mono-label">Attributed causes &amp; responsibility</p>
                    <p className="mt-2 text-[12.5px] leading-relaxed text-muted">{p.attributedCauses}</p>
                  </div>

                  <div className="grid grid-cols-1 gap-0 border-b border-line">
                    <div className="px-4 py-4">
                      <p className="mono-label">Strategic interests</p>
                      <ul className="mt-2 space-y-2">
                        {p.strategicInterests.map((item) => (
                          <li key={item} className="flex gap-2 text-[12.5px] leading-snug text-ink/85"><span className="mt-[7px] h-1 w-1 shrink-0 bg-amber" />{item}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="border-t border-line px-4 py-4">
                      <p className="mono-label">Proposed responses / policy positions</p>
                      <ol className="mt-2 space-y-2">
                        {p.proposedResponses.map((item, i) => (
                          <li key={item} className="flex gap-2 text-[12.5px] leading-snug text-ink/85"><span className="mt-[2px] font-mono text-[9px] text-faint">{String(i + 1).padStart(2, '0')}</span>{item}</li>
                        ))}
                      </ol>
                    </div>
                  </div>

                  <div className="flex-1 px-4 py-4">
                    <p className="mono-label">Claims &amp; evidence tagging</p>
                    <div className="mt-2.5 space-y-3.5">
                      {p.claims.map((claim) => (
                        <div key={claim.text} className="claim-row rounded-r border border-transparent py-0.5" data-status={claim.status}>
                          <div className="flex items-center gap-1.5">
                            {claim.status === 'contradicted' ? <CircleAlert size={12} className="text-crimson" /> : <Check size={12} className={claim.status === 'corroborated' ? 'text-emerald' : 'text-amber'} />}
                            <span className={`chip ${claim.status === 'contradicted' ? 'chip-crimson' : claim.status === 'corroborated' ? 'chip-emerald' : 'chip-amber'}`}>{claim.status}</span>
                          </div>
                          <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink/90">{claim.text}</p>
                          <div className="mt-1.5 flex flex-col gap-1">
                            {claim.evidence.map((ev) => (
                              <button
                                key={ev.id || ev.sourceName}
                                type="button"
                                onClick={() => setCitation({ ...ev, index: '·', dedupClusterId: 'See governance log' })}
                                className="group flex items-start gap-1.5 text-left font-mono text-[9.5px] leading-snug text-amber/90 hover:text-amber hover:underline underline-offset-2"
                                title="Open provenance drawer"
                              >
                                <ExternalLink size={10} className="mt-[2px] shrink-0" />
                                <span>{ev.sourceName}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <footer className="border-t border-line bg-paper/40 px-4 py-3">
                    <p className="mono-label">Desk sources</p>
                    <ul className="mt-2 space-y-1.5">
                      {p.sources.map((source) => (
                        <li key={source.name} className="flex items-center justify-between gap-2">
                          <a href={source.url} target="_blank" rel="noreferrer noopener" className="truncate text-[11px] text-muted hover:text-amber">{source.name}</a>
                          <SourceTypeChip type={source.type} compact />
                        </li>
                      ))}
                    </ul>
                  </footer>
                </motion.article>
              ))}
            </div>
          </div>

          <p className="font-mono text-[9.5px] leading-relaxed text-faint">
            Alignment is computed from each desk’s stance score relative to the five-ecosystem median. Claim tags reflect the cited evidence in the repository; “contradicted” means the cited source directly disputes that claim.
          </p>
        </>
      )}

      <AnimatePresence>
        {citation && <CitationDrawer citation={citation} onClose={() => setCitation(null)} />}
      </AnimatePresence>
    </div>
  );
}

export default function PerspectivesPage() {
  const [searchParams] = useSearchParams();
  const articleUrl = searchParams.get('article');
  if (articleUrl) return <ArticlePerspectives url={articleUrl} />;
  return <EventPerspectivesPage />;
}
