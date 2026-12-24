import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, BookOpenText, Columns3, Plus, RefreshCw, Waypoints } from 'lucide-react';
import { useApp, WEIGHT_META } from '../context/AppContext.jsx';
import WeightPanel from '../components/persona/WeightPanel.jsx';
import PersonaModal from '../components/persona/PersonaModal.jsx';
import { EmptyState, ErrorPanel, LoadingBlock, PageHeader, ScoreBar, formatDate } from '../components/ui/Primitives.jsx';

const FEATURE_LABELS = {
  emergingTrends: 'Emerging',
  expertImpact: 'Expert',
  historicalPrecedent: 'Precedent',
  regionalProximity: 'Regional',
  humanitarianImpact: 'Humanitarian',
};

function PhotoCredit({ text }) {
  if (!text) return null;
  return (
    <span className="pointer-events-none absolute bottom-0 right-0 bg-ink/75 px-1.5 py-0.5 font-sans text-[8.5px] font-semibold uppercase tracking-[0.06em] text-paper">
      Photo: {text}
    </span>
  );
}

function EventCard({ event, index, lead = false }) {
  const peakFeature = useMemo(() => {
    return WEIGHT_META.map(({ key }) => ({ key, value: event.features?.[key] ?? 0 })).sort((a, b) => b.value - a.value)[0];
  }, [event]);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ layout: { type: 'spring', stiffness: 380, damping: 34 }, duration: 0.25, delay: Math.min(index * 0.04, 0.16) }}
      className="group border border-ink/25 bg-surface transition-colors hover:border-accent"
    >
      {lead && event.image && (
        <Link to={`/events/${event.slug}/read`} className="relative block overflow-hidden border-b border-ink/20 bg-raised">
          <img
            src={event.image}
            alt={event.title}
            className="aspect-[16/9] w-full object-cover transition-transform duration-500 hover:scale-[1.02] md:aspect-[16/7]"
          />
          <PhotoCredit text={event.imageCredit} />
        </Link>
      )}
      <div className="flex flex-col gap-5 p-5 sm:p-6 md:flex-row md:items-start md:justify-between">
        {!lead && event.image && (
          <Link
            to={`/events/${event.slug}/read`}
            className="relative block shrink-0 overflow-hidden border border-ink/20 bg-raised md:w-[200px] lg:w-[220px]"
          >
            <img
              src={event.image}
              alt={event.title}
              loading="lazy"
              className="aspect-[16/10] w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
            />
            <PhotoCredit text={event.imageCredit} />
          </Link>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-sans text-[10.5px] font-semibold uppercase tracking-[0.1em]">
            <span className="text-accent">{event.clusterId}</span>
            {event.regionTags.map((tag) => (
              <span key={tag} className="flex items-center gap-2.5 text-muted">
                <span className="text-line">/</span>{tag}
              </span>
            ))}
            <span className="flex items-center gap-2.5 text-faint">
              <span className="text-line">/</span>confidence {event.confidenceScore}
            </span>
          </div>

          <Link to={`/events/${event.slug}/read`} className="mt-2.5 block">
            <h2 className={`text-balance font-display font-bold leading-[1.15] text-ink transition-colors group-hover:text-accent ${lead ? 'text-[27px] sm:text-[34px]' : 'text-[23px] sm:text-[27px]'}`}>
              {event.title}
            </h2>
          </Link>
          <p className="mt-2 max-w-3xl font-sans text-[14.5px] leading-relaxed text-muted">{event.subtitle}</p>
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-[10.5px] font-semibold uppercase tracking-[0.08em] text-faint">
            <span>{formatDate(event.eventDate)}</span>
            <span>{event.perspectiveCount} perspectives</span>
            <span>{event.citationCount} sources</span>
          </p>
        </div>

        <div className="flex shrink-0 items-end justify-between gap-5 border-ink/20 md:w-[150px] md:flex-col md:items-end md:border-l md:pl-5">
          <div className="md:text-right">
            <p className="font-sans text-[9.5px] font-bold uppercase tracking-[0.12em] text-faint">Importance</p>
            <p className="mt-1 font-display text-[38px] font-bold leading-none text-accent">
              {Number(event.importanceScore).toFixed(1)}
            </p>
            <p className="mt-1 font-sans text-[9.5px] font-semibold uppercase tracking-[0.1em] text-faint">of 100</p>
          </div>
          <span className="font-display text-[15px] font-bold text-faint md:pt-2 md:text-[13px]">
            No. {String(event.rank).padStart(2, '0')}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-5 gap-y-3.5 border-t border-ink/20 bg-raised px-5 py-4 sm:grid-cols-3 sm:px-6 lg:grid-cols-5">
        {WEIGHT_META.map(({ key }) => {
          const feature = event.features?.[key] ?? 0;
          const contribution = event.scoreBreakdown?.[key]?.contribution ?? 0;
          const isPeak = peakFeature?.key === key;
          return (
            <div key={key}>
              <div className="flex items-baseline justify-between gap-1">
                <span className={`font-sans text-[9.5px] font-bold uppercase tracking-[0.08em] ${isPeak ? 'text-ink' : 'text-muted'}`}>
                  {FEATURE_LABELS[key]}
                </span>
                <span className={`font-mono text-[11px] ${isPeak ? 'text-accent' : 'text-faint'}`}>{feature}</span>
              </div>
              <div className="mt-1.5">
                <ScoreBar value={feature} color={isPeak ? 'bg-accent' : 'bg-sand/50'} height="h-[3px]" />
              </div>
              <p className="mt-1 font-sans text-[9px] uppercase tracking-[0.06em] text-faint">+{Number(contribution).toFixed(1)} pts</p>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/20 px-5 py-3.5 sm:px-6">
        <span className="font-sans text-[10px] font-bold uppercase tracking-[0.12em] text-faint">
          {index === 0 ? 'Lead story' : `Story ${String(event.rank).padStart(2, '0')}`}
        </span>
        <div className="flex flex-wrap gap-2">
          <Link to={`/events/${event.slug}/read`} className="btn btn-primary btn-sm"><BookOpenText size={12} /> Read brief</Link>
          <Link to={`/events/${event.slug}/perspectives`} className="btn btn-sm"><Columns3 size={12} /> Compare</Link>
          <Link to={`/graph?event=${event.id}`} className="btn btn-sm"><Waypoints size={12} /> Graph</Link>
        </div>
      </div>
    </motion.article>
  );
}

export default function FeedPage() {
  const { events, eventsLoading, eventsError, refreshEvents, personas, currentPersonaId, selectPersona, personalizationEnabled, eventMeta } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [searchParams] = useSearchParams();
  const searchQ = (searchParams.get('q') || '').trim();
  const today = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());

  const visibleEvents = useMemo(() => {
    if (!searchQ) return events;
    const term = searchQ.toLowerCase();
    return events.filter((e) => [
      e.title, e.subtitle, e.clusterId, (e.regionTags || []).join(' '),
      e.emergingTrend?.label, e.imageCredit,
      e.layers?.brief?.title, e.layers?.intermediate?.title, e.layers?.extended?.title,
    ].join(' ').toLowerCase().includes(term));
  }, [events, searchQ]);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={`${today} · Personalized geopolitical briefing`}
        title="The world, ranked through your lens."
        subtitle="Four live clusters, five national narratives each, one adaptive reading order. Pick a lens and the feed re-sorts."
        actions={
          <>
            <button type="button" onClick={refreshEvents} className="btn" disabled={eventsLoading}>
              <RefreshCw size={13} className={eventsLoading ? 'animate-spin' : ''} /> Re-rank
            </button>
            <button type="button" onClick={() => setModalOpen(true)} className="btn btn-primary"><Plus size={14} /> New persona</button>
          </>
        }
      />

      <div className="flex flex-wrap items-stretch gap-2" aria-label="Persona selector">
        {personas.map((persona) => {
          const active = persona.id === currentPersonaId;
          return (
            <button
              key={persona.id}
              type="button"
              onClick={() => selectPersona(persona.id)}
              className={`border px-3 py-2 text-left transition-colors ${
                active ? 'border-accent bg-accent-soft text-accent' : 'border-ink/25 bg-surface text-ink hover:border-ink'
              }`}
              aria-pressed={active}
            >
              <span className="block font-sans text-[11px] font-bold uppercase tracking-[0.08em]">{persona.name}</span>
              <span className={`mt-0.5 block font-sans text-[9px] font-semibold uppercase tracking-[0.08em] ${active ? 'text-accent/80' : 'text-faint'}`}>
                {persona.isPredefined ? 'Predefined lens' : 'Custom · saved'}
              </span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-1.5 border border-dashed border-ink/35 px-3 py-2 font-sans text-[11px] font-bold uppercase tracking-[0.08em] text-muted transition-colors hover:border-accent hover:text-accent"
        >
          <Plus size={13} /> Custom lens
        </button>
      </div>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section aria-label="Ranked event feed" className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-ink pb-2">
            <h2 className="flex items-center gap-2 font-sans text-[13px] font-bold uppercase tracking-[0.12em] text-ink">
              <span className="inline-block h-2 w-2 bg-accent" />
              Top stories {eventMeta?.count ? <span className="text-faint">/ {eventMeta.count} signals</span> : null}
            </h2>
            <p className="font-sans text-[9.5px] font-bold uppercase tracking-[0.1em] text-faint">
              {personalizationEnabled ? `Lens applied · ${currentPersonaId ? 'persona weights' : 'default'}` : 'Neutral baseline · personalisation off'}
            </p>
          </div>

          {searchQ && (
            <p className="mb-3 font-sans text-[11px] uppercase tracking-[0.1em] text-faint">
              Search: {searchQ}
            </p>
          )}

          {eventsError && <div className="mb-4"><ErrorPanel message={eventsError} onRetry={refreshEvents} /></div>}
          {eventsLoading && !visibleEvents.length && <LoadingBlock label="Computing importance scores…" rows={3} />}
          {!eventsLoading && !eventsError && visibleEvents.length === 0 && (
            <EmptyState
              title={searchQ ? `No events match “${searchQ}”` : 'No events in the repository'}
              body={searchQ ? 'Try a different term, or clear the search to see all events.' : 'Run npm run seed to load the four geopolitical clusters, then refresh this view.'}
              action={<button type="button" onClick={refreshEvents} className="btn btn-primary">Refresh feed</button>}
            />
          )}
          {visibleEvents.length > 0 && (
            <motion.div layout className={`space-y-4 transition-opacity ${eventsLoading ? 'opacity-80' : 'opacity-100'}`}>
              <AnimatePresence mode="popLayout" initial={false}>
                {visibleEvents.map((event, index) => <EventCard key={event.id} event={event} index={index} lead={index === 0} />)}
              </AnimatePresence>
            </motion.div>
          )}
          <p className="mt-4 border-l-2 border-accent pl-3 font-sans text-[11.5px] leading-relaxed text-muted">
            Importance blends five editorial features through your weights. Moving a slider re-orders the feed; the event content does not change.
            <ArrowUpRight size={11} className="ml-1 inline-block text-accent" />
          </p>
        </section>

        <WeightPanel onCreate={() => setModalOpen(true)} />
      </div>

      <PersonaModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
