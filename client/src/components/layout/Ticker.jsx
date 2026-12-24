import { Link } from 'react-router-dom';
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';

function TickerItem({ children }) {
  return <span className="flex shrink-0 items-center gap-2.5 border-r border-ink/15 px-4 py-0.5">{children}</span>;
}

export default function Ticker() {
  const { events, eventsLoading, personalizationEnabled } = useApp();
  const sourceCount = events.reduce((sum, event) => sum + (event.citationCount || 0), 0);
  const items = events.flatMap((event) => {
    const velocity = Number(event.emergingTrend?.velocity || 0);
    return [
      {
        key: `${event.id}-trend`,
        to: `/events/${event.slug}/read`,
        content: (
          <>
            <span className="font-bold text-accent">{String(event.rank).padStart(2, '0')}</span>
            <span className="font-semibold text-ink">{event.title.length > 56 ? `${event.title.slice(0, 56)}…` : event.title}</span>
            <span className={`flex items-center gap-0.5 font-semibold ${velocity > 0 ? 'text-emerald' : velocity < 0 ? 'text-crimson' : 'text-faint'}`}>
              {velocity > 0 ? <ArrowUpRight size={11} /> : velocity < 0 ? <ArrowDownRight size={11} /> : <Minus size={11} />}
              {velocity > 0 ? '+' : ''}{velocity}%
            </span>
            <span className="text-muted">EIS {event.importanceScore}</span>
          </>
        ),
      },
      {
        key: `${event.id}-cluster`,
        to: `/events/${event.slug}/perspectives`,
        content: (
          <>
            <span className="text-faint">{event.clusterId}</span>
            <span className="text-muted">{event.regionTags.join(' · ')}</span>
            <span className="text-faint">conf. {event.confidenceScore}</span>
          </>
        ),
      },
    ];
  });

  if (!items.length && eventsLoading) {
    return (
      <div className="flex h-8 items-center gap-2 border-t border-ink/20 bg-raised px-4 font-sans text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
        <span className="h-1.5 w-1.5 animate-blink rounded-full bg-accent" /> Connecting to the live intelligence feed…
      </div>
    );
  }

  const loop = (
    <>
      {items.map((item) => (
        <Link key={item.key} to={item.to} className="contents">
          <TickerItem>{item.content}</TickerItem>
        </Link>
      ))}
      <TickerItem>
        <span className="font-bold text-faint">Desk status</span>
        <span className="text-muted">{events.length} clusters · {sourceCount} sources · persona {personalizationEnabled ? 'active' : 'off'}</span>
      </TickerItem>
    </>
  );

  return (
    <div className="ticker-wrap flex h-8 items-stretch border-t border-ink/20 bg-raised font-sans text-[10.5px] uppercase tracking-[0.06em] text-muted">
      <div className="z-10 flex shrink-0 items-center gap-1.5 border-r border-ink/20 bg-accent px-3 font-bold uppercase tracking-[0.12em] text-accent-ink">
        Just in
      </div>
      <div className="relative flex-1 overflow-hidden">
        <div className="ticker-track h-full items-center" aria-label="Live event clusters and trend velocity">
          <div className="flex h-full items-center">{loop}</div>
          <div className="flex h-full items-center" aria-hidden="true">{loop}</div>
        </div>
      </div>
    </div>
  );
}
