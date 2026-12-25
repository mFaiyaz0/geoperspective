import { useApp } from '../../context/AppContext.jsx';
import { Sparkles } from 'lucide-react';

export default function PersonaCorner() {
  const { currentPersona, personalizationEnabled, setPersonalizationEnabled } = useApp();
  if (!currentPersona) return null;

  const dv = currentPersona.dataVector || {};
  const interests = dv.interests?.length ? dv.interests : dv.topics || [];
  const categories = dv.newsCategories || [];

  return (
    <aside
      className="fixed bottom-4 right-4 z-30 w-[260px] max-w-[calc(100vw-2rem)] rounded-md border border-ink/25 bg-surface/95 p-4 shadow-[0_8px_24px_rgba(0,0,0,0.18)] backdrop-blur-sm"
      aria-label="Active persona"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 font-sans text-[9.5px] font-bold uppercase tracking-[0.12em] text-accent">
            <Sparkles size={11} /> Your lens
          </p>
          <p className="mt-1 truncate font-serif text-[17px] font-bold leading-tight text-ink">{currentPersona.name}</p>
          <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.08em] text-faint">
            {personalizationEnabled ? 'Personalised news on' : 'Personalisation paused'}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={personalizationEnabled}
          aria-label="Toggle personalisation"
          onClick={() => setPersonalizationEnabled(!personalizationEnabled)}
          className={`relative mt-1 h-5 w-9 shrink-0 border transition-colors ${personalizationEnabled ? 'border-accent bg-accent' : 'border-ink/30 bg-paper'}`}
        >
          <span className={`absolute top-[3px] h-3 w-3 transition-all ${personalizationEnabled ? 'left-[19px] bg-accent-ink' : 'left-[3px] bg-faint'}`} />
        </button>
      </div>

      {interests.length > 0 && (
        <div className="mt-3">
          <p className="mono-label">Interests</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {interests.slice(0, 6).map((item) => (
              <span key={item} className="chip !normal-case">{item}</span>
            ))}
          </div>
        </div>
      )}

      {categories.length > 0 && (
        <div className="mt-3">
          <p className="mono-label">News focus</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {categories.slice(0, 4).map((item) => (
              <span key={item} className="chip chip-sand !normal-case">{item}</span>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}