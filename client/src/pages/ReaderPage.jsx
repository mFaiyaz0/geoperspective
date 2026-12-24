import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, BookOpenText, Check, Clock3, Quote, ShieldCheck } from 'lucide-react';
import api from '../services/api.js';
import { useApp } from '../context/AppContext.jsx';
import { DEPTHS } from '../utils/constants.js';
import { CitationDrawer, EmptyState, ErrorPanel, InlineText, LoadingBlock, PageHeader, SourceTypeChip, formatDate } from '../components/ui/Primitives.jsx';
import ArticleReader from '../components/article/ArticleReader.jsx';

function layerText(layer) {
  if (!layer) return '';
  return [
    ...(layer.paragraphs || []),
    ...(layer.sections || []).flatMap((section) => [section.heading || '', section.pullQuote || '', ...(section.paragraphs || [])]),
    ...(layer.timeline || []).flatMap((item) => [item.title || '', item.detail || '']),
    layer.takeaway || '',
    ...(layer.keyFacts || []),
    ...(layer.actors || []),
  ].join(' ');
}

function EventReaderPage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { events, eventsLoading, eventsError, refreshEvents, currentPersona } = useApp();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);
  const [depth, setDepth] = useState(() => (['brief', 'intermediate', 'extended'].includes(currentPersona?.dataVector?.readingDepth) ? currentPersona.dataVector.readingDepth : 'brief'));
  const [citation, setCitation] = useState(null);
  const [progress, setProgress] = useState(0);
  const [perspectivesData, setPerspectivesData] = useState(null);
  const [perspectivesLoading, setPerspectivesLoading] = useState(false);
  const [partyPositionsData, setPartyPositionsData] = useState(null);
  const [partyPositionsLoading, setPartyPositionsLoading] = useState(false);
  const articleRef = useRef(null);

  const selected = useMemo(() => {
    const requested = slug || searchParams.get('event');
    if (!requested) return events[0] || null;
    return events.find((item) => item.slug === requested || item.id === requested) || events[0] || null;
  }, [events, slug, searchParams]);

  useEffect(() => {
    if (selected && slug !== selected.slug) navigate(`/events/${selected.slug}/read`, { replace: true });
  }, [selected, slug, navigate]);

  useEffect(() => {
    if (!selected) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    api
      .getEvent(selected.id)
      .then((res) => {
        if (!cancelled) setEvent(res);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [selected, reload]);

  useEffect(() => {
    if (!selected) return;
    let cancelled = false;
    setPerspectivesLoading(true);
    api
      .getPerspectives(selected.id)
      .then((res) => { if (!cancelled) setPerspectivesData(res); })
      .catch(() => { if (!cancelled) setPerspectivesData(null); })
      .finally(() => { if (!cancelled) setPerspectivesLoading(false); });
    return () => { cancelled = true; };
  }, [selected]);

  useEffect(() => {
    if (!selected) return;
    let cancelled = false;
    setPartyPositionsLoading(true);
    api
      .getPartyPositions(selected.id)
      .then((res) => { if (!cancelled) setPartyPositionsData(res); })
      .catch(() => { if (!cancelled) setPartyPositionsData(null); })
      .finally(() => { if (!cancelled) setPartyPositionsLoading(false); });
    return () => { cancelled = true; };
  }, [selected]);

  const layer = event?.layers?.[depth];
  const activeDepth = DEPTHS.find((item) => item.key === depth) || DEPTHS[0];
  const layerCitations = useMemo(() => {
    const text = layerText(layer);
    const found = [...text.matchAll(/\[\[(\d+)\]\]/g)].map((match) => Number(match[1]));
    return [...new Set(found)].sort((a, b) => a - b).map((index) => event?.citations?.find((c) => c.index === index)).filter(Boolean);
  }, [layer, event]);

  useEffect(() => {
    const onScroll = () => {
      const el = articleRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const viewport = window.innerHeight;
      const total = rect.height - viewport * 0.55;
      if (total <= 0) {
        setProgress(100);
        return;
      }
      const scrolled = Math.min(Math.max(-rect.top + viewport * 0.22, 0), total);
      setProgress(Math.round((scrolled / total) * 100));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [event, depth]);

  useEffect(() => {
    setProgress(0);
  }, [depth, event?.id]);

  const changeDepth = (next) => {
    if (next === depth) return;
    setDepth(next);
    const el = articleRef.current;
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 132;
      window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });
    }
  };

  const onSelectEvent = (id) => {
    const next = events.find((item) => item.id === id);
    if (next) navigate(`/events/${next.slug}/read`);
  };

  if (eventsError && !events.length) return <ErrorPanel message={eventsError} onRetry={refreshEvents} />;
  if (eventsLoading && !events.length) return <LoadingBlock label="Loading reading desk…" rows={5} />;
  if (!selected) return <EmptyState title="No events available" body="Seed the database to start reading." />;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Progressive news reader · three verified depths"
        title="Read the same story at the speed you need."
        subtitle="Every layer is sourced from the same evidence base. Switch from a 60-second brief to a one-hour analytical deep dive without losing the provenance trail."
        actions={
          <select className="select !w-auto max-w-[340px]" value={selected.id} onChange={(e) => onSelectEvent(e.target.value)} aria-label="Select event to read">
            {events.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
        }
      />

      {error && <ErrorPanel message={error} onRetry={() => setReload((n) => n + 1)} />}
      {loading && !event && <LoadingBlock label="Opening the progressive content layer…" rows={7} />}

      {event && (
        <>
          <section className="panel overflow-hidden" aria-label="Reading depth selector">
            <div className="grid grid-cols-1 gap-px bg-line md:grid-cols-3">
              {DEPTHS.map((item) => {
                const active = item.key === depth;
                const minutes = event.layers?.[item.key]?.minutes || 0;
                return (
                  <button key={item.key} type="button" onClick={() => changeDepth(item.key)} aria-pressed={active} className={`group relative bg-surface px-4 py-4 text-left transition-colors sm:px-5 ${active ? 'bg-raised' : 'hover:bg-raised/50'}`}>
                    <span className={`absolute inset-x-0 top-0 h-[2px] transition-colors ${active ? 'bg-amber' : 'bg-transparent group-hover:bg-line'}`} />
                    <div className="flex items-center justify-between gap-2">
                      <span className={`font-mono text-[9.5px] uppercase tracking-[0.12em] ${active ? 'text-amber' : 'text-faint'}`}>{item.layer}</span>
                      <span className="flex items-center gap-1 font-mono text-[10px] text-muted"><Clock3 size={11} /> ~{minutes} min</span>
                    </div>
                    <p className={`mt-1.5 font-serif text-[19px] font-semibold ${active ? 'text-ink' : 'text-muted group-hover:text-ink'}`}>{item.label}</p>
                    <p className="mt-1 text-[11.5px] leading-snug text-faint">{item.blurb}</p>
                  </button>
                );
              })}
            </div>
            <div className="h-[3px] w-full bg-line">
              <motion.div className="h-full bg-amber" animate={{ width: `${progress}%` }} transition={{ type: 'spring', stiffness: 180, damping: 30 }} />
            </div>
          </section>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-[9.5px] uppercase tracking-[0.08em] text-faint">
            <span className="text-amber">{event.clusterId}</span>
            <span>{formatDate(event.eventDate)}</span>
            <span>confidence {event.confidenceScore}/100</span>
            <span>{event.citations?.length || 0} verified sources</span>
            <span className="ml-auto flex items-center gap-1.5 text-muted"><BookOpenText size={11} /> {activeDepth.layer} · {progress}% of layer</span>
          </div>

          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_292px]">
            <motion.article ref={articleRef} layout className="panel min-w-0 overflow-hidden" aria-label={`${activeDepth.label} reading layer`}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`${event.id}-${depth}`}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="px-5 py-7 sm:px-9 sm:py-9 lg:px-12"
                >
                  <header className="mx-auto max-w-[780px] border-b border-line pb-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="eyebrow text-amber">{layer?.eyebrow || activeDepth.label}</p>
                      <span className="mono-label">{event.layers?.[depth]?.minutes} min read · {activeDepth.label}</span>
                    </div>
                    <h2 className="display mt-3 text-balance text-[30px] leading-[1.08] sm:text-[40px]">{layer?.title}</h2>
                    <p className="mt-3 max-w-2xl font-serif text-[16px] italic leading-relaxed text-muted">{event.title}</p>
                  </header>

                  <div className="article-prose mx-auto mt-7 max-w-[780px]">
                    {(layer?.paragraphs || []).map((paragraph, i) => (
                      <p key={i}><InlineText text={paragraph} citations={event.citations} onCite={setCitation} /></p>
                    ))}

                    {depth === 'brief' && (
                      <>
                        <div className="my-6 grid gap-px overflow-hidden rounded border border-line bg-line sm:grid-cols-[1.5fr_1fr]">
                          <div className="bg-paper/70 p-4">
                            <p className="mono-label">What you need to know</p>
                            <ul className="mt-3 space-y-2.5">
                              {(layer?.keyFacts || []).map((fact) => (
                                <li key={fact} className="flex gap-2.5 font-sans text-[12.5px] leading-relaxed text-ink/90">
                                  <Check size={13} className="mt-0.5 shrink-0 text-amber" />{fact}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div className="bg-paper/70 p-4">
                            <p className="mono-label">Key actors</p>
                            <div className="mt-3 flex flex-wrap gap-1.5">
                              {(layer?.actors || []).map((actor) => <span key={actor} className="chip !normal-case">{actor}</span>)}
                            </div>
                          </div>
                        </div>
                      </>
                    )}

                    {(layer?.sections || []).map((section, index) => (
                      <section key={section.heading || index} className="mt-8">
                        <h3 className="mb-4 flex items-baseline gap-3 font-serif text-[23px] font-semibold leading-tight text-ink">
                          <span className="font-mono text-[10px] font-normal tracking-[0.1em] text-amber">{String(index + 1).padStart(2, '0')}</span>
                          {section.heading}
                        </h3>
                        {(section.paragraphs || []).map((paragraph, i) => (
                          <p key={i}><InlineText text={paragraph} citations={event.citations} onCite={setCitation} /></p>
                        ))}
                        {section.pullQuote && (
                          <figure className="my-7 border-y border-line py-5">
                            <Quote size={17} className="mb-2 text-amber" />
                            <blockquote className="font-serif text-[23px] font-semibold italic leading-[1.35] text-ink">“{section.pullQuote}”</blockquote>
                          </figure>
                        )}
                      </section>
                    ))}

                    {depth === 'extended' && (layer?.timeline || []).length > 0 && (
                      <section className="my-9 font-sans">
                        <p className="eyebrow mb-4">Historical timeline</p>
                        <ol className="relative ml-2 border-l border-line">
                          {(layer?.timeline || []).map((item) => (
                            <li key={`${item.date}-${item.title}`} className="relative pb-5 pl-5 last:pb-0">
                              <span className="absolute -left-[4.5px] top-[5px] h-2 w-2 rounded-full border border-amber bg-paper" />
                              <div className="flex flex-wrap items-baseline gap-x-3">
                                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-amber">{item.date}</span>
                                <span className="font-serif text-[17px] font-semibold text-ink">{item.title}</span>
                              </div>
                              <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{item.detail}</p>
                            </li>
                          ))}
                        </ol>
                      </section>
                    )}

                    {layer?.takeaway && (
                      <div className="mt-8 border-l-2 border-amber bg-raised/70 px-4 py-4 font-sans">
                        <p className="mono-label text-amber">Analyst’s takeaway</p>
                        <p className="mt-2 font-serif text-[17.5px] font-medium leading-relaxed text-ink">{layer.takeaway}</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.article>

            <aside className="space-y-4 xl:sticky xl:top-[96px] xl:self-start">
              <div className="panel p-4">
                <p className="eyebrow">Progressive depth</p>
                <div className="mt-3 space-y-2.5">
                  {DEPTHS.map((item) => {
                    const active = item.key === depth;
                    return (
                      <button key={item.key} type="button" onClick={() => changeDepth(item.key)} className={`flex w-full items-center justify-between rounded border px-3 py-2 text-left transition-colors ${active ? 'border-amber/60 bg-amber/10 text-amber' : 'border-line text-muted hover:text-ink'}`}>
                        <span className="text-[12px] font-medium">{item.layer} · {item.label}</span>
                        <span className="font-mono text-[10px]">{event.layers?.[item.key]?.minutes}′</span>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-4 h-1 w-full overflow-hidden rounded bg-line">
                  <motion.div className="h-full bg-amber" animate={{ width: `${progress}%` }} />
                </div>
                <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.08em] text-faint">{progress}% through this layer</p>
              </div>

              <div className="panel p-4">
                <div className="flex items-center justify-between">
                  <p className="eyebrow">Cited in this layer</p>
                  <span className="font-mono text-[10px] text-amber">{layerCitations.length}</span>
                </div>
                <div className="mt-3 space-y-2.5">
                  {layerCitations.map((c) => (
                    <button key={c.index} type="button" onClick={() => setCitation(c)} className="flex w-full items-start gap-2.5 rounded border border-transparent px-1.5 py-1.5 text-left transition-colors hover:border-line hover:bg-raised/60">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[2px] border border-amber/40 bg-amber/10 font-mono text-[9px] text-amber">{c.index}</span>
                      <span className="min-w-0">
                        <span className="block font-serif text-[12.5px] font-semibold leading-snug text-ink">{c.sourceName}</span>
                        <span className="mt-1 block"><SourceTypeChip type={c.sourceType} compact /></span>
                      </span>
                    </button>
                  ))}
                  {layerCitations.length === 0 && <p className="text-[12px] text-faint">No inline citations in this layer.</p>}
                </div>
                <p className="mt-3 flex items-start gap-1.5 border-t border-line pt-3 text-[10.5px] leading-snug text-faint">
                  <ShieldCheck size={12} className="mt-0.5 shrink-0 text-emerald" /> Click any citation to open its provenance, reliability and translation record.
                </p>
              </div>

              <button type="button" onClick={() => navigate(`/events/${event.slug}/perspectives`)} className="btn w-full justify-between">
                Compare all five perspectives <ArrowUpRight size={13} />
              </button>
            </aside>
          </div>

          <section className="panel overflow-hidden" aria-label="How different platforms saw this news">
            <div className="flex items-center justify-between border-b border-line px-5 py-3">
              <div>
                <p className="eyebrow">How different platforms saw this news</p>
                <h3 className="mt-0.5 font-serif text-[19px] font-semibold">Parties and papers, side by side</h3>
              </div>
              <button type="button" onClick={() => navigate(`/events/${event.slug}/perspectives`)} className="btn btn-sm">
                Full comparison <ArrowUpRight size={12} />
              </button>
            </div>
            {perspectivesLoading && <p className="px-5 py-4 text-[12px] text-faint">Loading perspectives…</p>}
            {!perspectivesLoading && perspectivesData?.perspectives?.length > 0 && (
              <div className="grid gap-px bg-line md:grid-cols-2 xl:grid-cols-3">
                {perspectivesData.perspectives.map((p) => (
                  <article key={p.country} className="bg-surface px-4 py-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="eyebrow">{p.edition}</p>
                        <h4 className="mt-1 font-serif text-[17px] font-bold leading-tight">{p.countryName}</h4>
                      </div>
                      <span className={`chip ${p.alignment === 'dissent' ? 'chip-amber' : p.alignment === 'consensus' ? 'chip-emerald' : 'chip-sand'}`}>{p.alignment}</span>
                    </div>
                    <p className="mt-2 font-serif text-[13.5px] font-semibold leading-snug text-ink">{p.stanceLabel}</p>
                    <p className="mt-1.5 line-clamp-3 text-[12px] leading-relaxed text-muted">{p.coreNarrative}</p>
                    <ul className="mt-2 space-y-1">
                      {(p.sources || []).slice(0, 2).map((s) => (
                        <li key={s.name} className="truncate font-mono text-[9.5px] text-faint">
                          <a href={s.url} target="_blank" rel="noreferrer noopener" className="hover:text-amber">{s.name}</a>
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            )}
            {!perspectivesLoading && (!perspectivesData?.perspectives?.length) && (
              <p className="px-5 py-4 text-[12px] text-faint">No perspectives available for this event.</p>
            )}
          </section>

          <section className="panel overflow-hidden" aria-label="What the parties said">
            <div className="flex items-center justify-between border-b border-line px-5 py-3">
              <div>
                <p className="eyebrow">What the parties said</p>
                <h3 className="mt-0.5 font-serif text-[19px] font-semibold">Party positions on this news</h3>
              </div>
              <span className="font-mono text-[10px] text-faint">{partyPositionsData?.parties?.length || 0} parties</span>
            </div>
            {partyPositionsLoading && <p className="px-5 py-4 text-[12px] text-faint">Loading party positions…</p>}
            {!partyPositionsLoading && partyPositionsData?.parties?.length > 0 && (
              <div className="grid gap-px bg-line md:grid-cols-2 xl:grid-cols-3">
                {partyPositionsData.parties.map((p) => (
                  <article key={`${p.country}-${p.shortName}`} className="bg-surface px-4 py-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="inline-block h-3 w-3 shrink-0 rounded-sm" style={{ backgroundColor: p.color || '#999' }} />
                        <div>
                          <p className="eyebrow">{p.countryName}</p>
                          <h4 className="mt-0.5 font-serif text-[16px] font-bold leading-tight">{p.shortName}</h4>
                        </div>
                      </div>
                      <span className={`chip ${p.alignment === 'dissent' ? 'chip-amber' : p.alignment === 'consensus' ? 'chip-emerald' : 'chip-sand'}`}>{p.alignment}</span>
                    </div>
                    <p className="mt-1 font-mono text-[9.5px] text-faint">{p.party}</p>
                    <p className="mt-2 font-serif text-[12.5px] font-semibold leading-snug text-ink">{p.stanceLabel}</p>
                    <p className="mt-1.5 line-clamp-4 text-[12px] leading-relaxed text-muted">{p.statement}</p>
                    <ul className="mt-2 space-y-1">
                      {(p.sources || []).slice(0, 2).map((s) => (
                        <li key={s.name} className="truncate font-mono text-[9.5px] text-faint">
                          <a href={s.url} target="_blank" rel="noreferrer noopener" className="hover:text-amber">{s.name}</a>
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            )}
            {!partyPositionsLoading && (!partyPositionsData?.parties?.length) && (
              <p className="px-5 py-4 text-[12px] text-faint">No party positions available for this event.</p>
            )}
          </section>
        </>
      )}

      <AnimatePresence>
        {citation && <CitationDrawer citation={citation} onClose={() => setCitation(null)} />}
      </AnimatePresence>
    </div>
  );
}

export default function ReaderPage() {
  const [searchParams] = useSearchParams();
  const articleUrl = searchParams.get('article');
  if (articleUrl) return <ArticleReader url={articleUrl} />;
  return <EventReaderPage />;
}
