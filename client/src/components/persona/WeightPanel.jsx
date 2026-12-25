import { RotateCcw, Save, SlidersHorizontal, Sparkles } from 'lucide-react';
import { useApp, WEIGHT_META } from '../../context/AppContext.jsx';

export default function WeightPanel({ onCreate }) {
  const {
    personas, currentPersona, currentPersonaId, selectPersona, weights, setWeight, resetWeights,
    savingState, personalizationEnabled, setPersonalizationEnabled, deletePersona,
  } = useApp();

  const handleDelete = async () => {
    if (!currentPersona || currentPersona.isPredefined) return;
    if (!window.confirm(`Delete the custom persona “${currentPersona.name}”?`)) return;
    try {
      await deletePersona(currentPersona.id);
    } catch (error) {
      window.alert(error.message);
    }
  };

  return (
    <aside className="border border-ink/25 bg-surface" aria-label="Prioritisation engine">
      <div className="border-b border-ink/20 px-5 py-3.5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="flex items-center gap-1.5 font-sans text-[9.5px] font-bold uppercase tracking-[0.12em] text-accent">
              <SlidersHorizontal size={11} /> Prioritisation engine
            </p>
            <h2 className="mt-1.5 font-display text-[22px] font-bold leading-tight text-ink">Tune your lens</h2>
          </div>
          <span className={`mt-1 shrink-0 font-sans text-[9px] font-bold uppercase tracking-[0.1em] ${savingState === 'error' ? 'text-crimson' : savingState === 'saved' ? 'text-emerald' : 'text-faint'}`}>
            {savingState === 'saving' ? <><Save size={10} className="animate-pulse" /> Saving</> : savingState === 'saved' ? <><Save size={10} /> Saved</> : savingState === 'error' ? 'Not saved' : 'Auto-save'}
          </span>
        </div>
      </div>

      <div className="px-5 py-4">
        <label htmlFor="persona-select" className="font-sans text-[9.5px] font-bold uppercase tracking-[0.12em] text-faint">Persona lens</label>
        <select id="persona-select" className="mt-1.5 w-full border border-ink/25 bg-paper px-3 py-2 text-[13px] text-ink focus:border-accent" value={currentPersonaId || ''} onChange={(event) => selectPersona(event.target.value)} disabled={!currentPersona}>
          {!currentPersona && <option value="">Loading…</option>}
          {personas.map((persona) => (
            <option key={persona.id} value={persona.id}>{persona.name}{persona.isPredefined ? '' : ' (custom)'}</option>
          ))}
        </select>
        <p className="mt-2 font-sans text-[12px] leading-relaxed text-muted">{currentPersona?.description || 'Choose a lens to re-rank the feed.'}</p>
      </div>

      <div className="flex items-center justify-between gap-3 border-y border-ink/20 bg-raised px-5 py-3">
        <div>
          <p className="font-sans text-[11px] font-bold uppercase tracking-[0.08em] text-ink">Personalisation</p>
          <p className="mt-0.5 font-sans text-[10.5px] text-muted">{personalizationEnabled ? 'Weights applied to live ranking' : 'Neutral baseline ranking'}</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={personalizationEnabled}
          aria-label="Toggle personalisation"
          onClick={() => setPersonalizationEnabled(!personalizationEnabled)}
          className={`relative h-5 w-9 shrink-0 border transition-colors ${personalizationEnabled ? 'border-accent bg-accent' : 'border-ink/30 bg-paper'}`}
        >
          <span className={`absolute top-[3px] h-3 w-3 transition-all ${personalizationEnabled ? 'left-[19px] bg-accent-ink' : 'left-[3px] bg-faint'}`} />
        </button>
      </div>

      <div className={`space-y-4 px-5 py-4 ${personalizationEnabled ? '' : 'pointer-events-none opacity-45'}`}>
        {WEIGHT_META.map(({ key, label, hint }) => (
          <div key={key}>
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor={`weight-${key}`} className="font-sans text-[11px] font-bold uppercase tracking-[0.06em] text-ink">{label}</label>
              <span className="font-mono text-[11px] text-accent">{weights[key]}</span>
            </div>
            <input
              id={`weight-${key}`}
              type="range"
              min="0"
              max="100"
              step="1"
              value={weights[key]}
              onChange={(event) => setWeight(key, event.target.value)}
              className="mt-2 w-full"
              aria-valuetext={`${weights[key]} out of 100`}
            />
            <p className="mt-1 font-sans text-[10.5px] leading-snug text-faint">{hint}</p>
          </div>
        ))}
      </div>

      <div className="border-t border-ink/20 px-5 py-4">
        <p className="font-sans text-[10.5px] leading-relaxed text-faint">
          Importance = sum of each feature weighted by its slider. Moving one slider rebalances the rest and re-sorts the feed.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={resetWeights} className="btn btn-sm flex-1"><RotateCcw size={12} /> Reset</button>
          <button type="button" onClick={onCreate} className="btn btn-sm btn-primary flex-1"><Sparkles size={12} /> New lens</button>
        </div>
        {currentPersona && !currentPersona.isPredefined && (
          <button type="button" onClick={handleDelete} className="btn btn-sm btn-danger mt-2 w-full">Delete custom lens</button>
        )}
      </div>
    </aside>
  );
}
