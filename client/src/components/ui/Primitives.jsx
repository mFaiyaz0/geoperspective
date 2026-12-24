import { Fragment } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, ArrowUpRight, ExternalLink, FileText, Languages, ShieldCheck, X } from 'lucide-react';

export function formatDate(value, opts = { month: 'short', day: 'numeric', year: 'numeric' }) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-GB', opts).format(date);
}

export function formatTime(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(value));
}

export function SourceTypeChip({ type, compact = false }) {
  const map = {
    'Government & Official Sources': 'chip-amber',
    'Research Papers / Policy Docs': 'chip-emerald',
    'International News Media': 'chip-sand',
    'Regional / Independent Media': 'chip-amber',
    'Expert Commentary': 'chip-crimson',
  };
  const short = {
    'Government & Official Sources': 'Official',
    'Research Papers / Policy Docs': 'Research',
    'International News Media': 'Intl. media',
    'Regional / Independent Media': 'Regional media',
    'Expert Commentary': 'Expert',
  };
  return <span className={`chip ${map[type] || ''}`}>{compact ? short[type] || type : type}</span>;
}

export function LoadingBlock({ label = 'Retrieving intelligence…', rows = 3 }) {
  return (
    <div className="panel p-8" role="status" aria-live="polite">
      <div className="flex items-center gap-3">
        <span className="h-1.5 w-1.5 animate-blink rounded-full bg-amber" />
        <span className="mono-label">{label}</span>
      </div>
      <div className="mt-6 space-y-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-3 animate-pulse bg-raised" style={{ width: `${88 - i * 14}%` }} />
        ))}
      </div>
    </div>
  );
}

export function ErrorPanel({ message, onRetry, title = 'Signal interrupted' }) {
  return (
    <div className="panel border-crimson/30 p-6" role="alert">
      <div className="flex items-start gap-3">
        <AlertTriangle size={17} className="mt-0.5 shrink-0 text-crimson" />
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-xl font-bold">{title}</h3>
          <p className="mt-1 text-[13px] text-muted">{message || 'Something went wrong while contacting the intelligence service.'}</p>
          {onRetry && (
            <button type="button" onClick={onRetry} className="btn btn-sm mt-4">
              Retry request
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function EmptyState({ title, body, action }) {
  return (
    <div className="panel flex flex-col items-center px-6 py-14 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded border border-line bg-raised text-faint">
        <FileText size={18} />
      </div>
      <h3 className="mt-4 font-display text-[22px] font-bold">{title}</h3>
      <p className="mt-1.5 max-w-md text-[13px] text-muted">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function PageHeader({ eyebrow, title, subtitle, actions, children }) {
  return (
    <header className="border-b border-ink pb-5">
      <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
        <div className="min-w-0 max-w-4xl">
          {eyebrow && (
            <p className="flex items-center gap-2 font-sans text-[11px] font-bold uppercase tracking-[0.12em] text-accent">
              <span className="inline-block h-2 w-2 bg-accent" />
              {eyebrow}
            </p>
          )}
          <h1 className="display mt-2.5 text-balance text-[30px] leading-[1.07] sm:text-[46px]">{title}</h1>
          {subtitle && <p className="mt-3 max-w-3xl font-sans text-[14.5px] leading-relaxed text-muted">{subtitle}</p>}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children}
    </header>
  );
}

export function ScoreBar({ value, color = 'bg-amber', height = 'h-1' }) {
  return (
    <div className={`w-full overflow-hidden rounded-[1px] bg-line ${height}`}>
      <div className={`${color} ${height} rounded-[1px] transition-all duration-500`} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export function Stat({ label, value, sub, tone = 'text-ink' }) {
  return (
    <div className="border-l border-line pl-3 first:border-l-0 first:pl-0">
      <p className="mono-label">{label}</p>
      <p className={`mt-1 font-mono text-xl font-medium leading-none ${tone}`}>{value}</p>
      {sub && <p className="mt-1.5 text-[11px] leading-snug text-faint">{sub}</p>}
    </div>
  );
}

/**
 * Renders inline citation markers and **emphasis** in editorial prose and Q&A answers.
 * Accepts both [[1]] (article layers) and [1] (Q&A) markers.
 */
export function InlineText({ text, citations = [], onCite, className = '' }) {
  const parts = String(text || '').split(/(\*\*[^*]+\*\*|\[\[\d+\]\]|\[\d+\])/g).filter(Boolean);
  return (
    <span className={className}>
      {parts.map((part, index) => {
        const bold = part.match(/^\*\*([^*]+)\*\*$/);
        if (bold) return <strong key={index} className="font-semibold text-ink">{bold[1]}</strong>;
        const cite = part.match(/^\[\[?(\d+)\]\]?$/);
        if (cite) {
          const n = Number(cite[1]);
          const citation = citations.find((c) => c.index === n);
          if (onCite) {
            return (
              <button
                key={index}
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onCite(citation || { index: n });
                }}
                className="cite-btn"
                aria-label={`Open source ${n}`}
                title={citation?.sourceName || `Source ${n}`}
              >
                {n}
              </button>
            );
          }
          return <sup key={index} className="ml-0.5 font-sans text-[9px] font-bold text-accent">[{n}]</sup>;
        }
        return <Fragment key={index}>{part}</Fragment>;
      })}
    </span>
  );
}

export function CitationDrawer({ citation, onClose }) {
  const open = Boolean(citation);
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-40 bg-ink/45"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[430px] flex-col border-l border-line bg-surface shadow-2xl"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 280 }}
            role="dialog"
            aria-modal="true"
            aria-label="Source provenance"
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <p className="eyebrow">Provenance record</p>
                <p className="mt-1 font-display text-xl font-bold">Source {citation?.index ?? '—'}</p>
              </div>
              <button type="button" onClick={onClose} className="btn btn-ghost btn-sm" aria-label="Close provenance drawer">
                <X size={16} />
              </button>
            </div>
            {citation && (
              <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
                <div>
                  <p className="mono-label">Source</p>
                  <h3 className="mt-1.5 font-display text-[20px] font-bold leading-snug">{citation.sourceName}</h3>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {citation.sourceType && <SourceTypeChip type={citation.sourceType} />}
                    {citation.stance && (
                      <span className={`chip ${citation.stance === 'contradicting' ? 'chip-amber' : citation.stance === 'supporting' ? 'chip-emerald' : 'chip-sand'}`}>
                        {citation.stance}
                      </span>
                    )}
                  </div>
                </div>

                <blockquote className="border-l-2 border-amber bg-raised/60 px-4 py-3 font-serif text-[15.5px] leading-relaxed text-ink/90">
                  “{citation.excerpt}”
                </blockquote>

                <dl className="grid grid-cols-2 gap-px overflow-hidden rounded border border-line bg-line">
                  <MetaCell icon={<ShieldCheck size={12} />} label="Reliability" value={citation.reliability != null ? `${citation.reliability} / 100` : '—'} />
                  <MetaCell label="Published" value={formatDate(citation.publishedAt)} />
                  <MetaCell icon={<Languages size={12} />} label="Original language" value={citation.originalLanguage || '—'} />
                  <MetaCell label="Translation" value={(citation.translationStatus || 'original').replace('_', ' ')} />
                  <MetaCell label="Deduplication cluster" value={citation.dedupClusterId || '—'} mono />
                  <MetaCell label="Perspective" value={citation.perspectiveCountry || 'Cross-regional'} />
                </dl>

                {citation.url && (
                  <a href={citation.url} target="_blank" rel="noreferrer noopener" className="btn btn-primary w-full">
                    Open source provenance <ExternalLink size={13} />
                  </a>
                )}
                <p className="text-[11px] leading-relaxed text-faint">
                  Links resolve to the publisher’s official domain. Excerpts are normalized for length and translated where necessary; see Sources &amp; Governance for pipeline traceability.
                </p>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function MetaCell({ label, value, icon, mono }) {
  return (
    <div className="bg-surface px-3 py-2.5">
      <dt className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-faint">
        {icon}{label}
      </dt>
      <dd className={`mt-1 break-words text-[12px] text-ink ${mono ? 'font-mono text-[11px]' : ''}`}>{value}</dd>
    </div>
  );
}

export function InlineLink({ children, ...props }) {
  return (
    <a className="inline-flex items-center gap-1 text-crimson hover:underline underline-offset-2" {...props}>
      {children} <ArrowUpRight size={12} />
    </a>
  );
}

export { motion, AnimatePresence };
