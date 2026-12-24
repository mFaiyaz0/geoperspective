import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useApp, WEIGHT_META } from '../../context/AppContext.jsx';

const REGIONS = ['Global', 'India', 'China', 'US', 'Russia', 'EU'];
const INITIAL = { name: '', description: '', weights: { emergingTrends: 50, expertImpact: 50, historicalPrecedent: 50, regionalProximity: 50, humanitarianImpact: 50 }, regionFocus: ['Global'] };

export default function PersonaModal({ open, onClose }) {
  const { createPersona } = useApp();
  const [form, setForm] = useState(INITIAL);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(INITIAL);
      setError(null);
      setSubmitting(false);
    }
  }, [open]);

  useEffect(() => {
    const onKey = (event) => { if (event.key === 'Escape' && !submitting) onClose(); };
    if (open) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, submitting]);

  const toggleRegion = (region) => {
    setForm((prev) => ({
      ...prev,
      regionFocus: prev.regionFocus.includes(region) ? prev.regionFocus.filter((r) => r !== region) : [...prev.regionFocus, region],
    }));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (form.name.trim().length < 2) {
      setError('Give your persona a name of at least 2 characters.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await createPersona({ ...form, name: form.name.trim(), description: form.description.trim() });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-ink/70 px-4 py-[6vh] backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={() => !submitting && onClose()}>
          <motion.form
            onSubmit={submit}
            className="w-full max-w-[600px] rounded-md border border-line bg-surface "
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.18 }}
            onMouseDown={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Create a custom persona"
          >
            <div className="flex items-start justify-between border-b border-line px-5 py-4">
              <div>
                <p className="eyebrow">Saved to MongoDB</p>
                <h2 className="mt-1 font-serif text-[23px] font-semibold">Create a custom persona</h2>
                <p className="mt-1 text-[12px] text-muted">Set your own editorial priorities and region focus. You can keep tuning the sliders afterwards.</p>
              </div>
              <button type="button" onClick={onClose} className="btn btn-ghost btn-sm" aria-label="Close persona modal" disabled={submitting}><X size={16} /></button>
            </div>

            <div className="space-y-4 px-5 py-5">
              <div>
                <label htmlFor="persona-name" className="mono-label">Persona name</label>
                <input id="persona-name" className="input mt-1.5" maxLength={60} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="e.g. Himalayan Water Diplomat" autoFocus />
              </div>
              <div>
                <label htmlFor="persona-description" className="mono-label">Desk description <span className="normal-case tracking-normal">(optional)</span></label>
                <textarea id="persona-description" className="input mt-1.5 min-h-[68px] resize-y" maxLength={240} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="What should this lens prioritise?" />
              </div>

              <div>
                <p className="mono-label">Region focus</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {REGIONS.map((region) => {
                    const active = form.regionFocus.includes(region);
                    return (
                      <button key={region} type="button" onClick={() => toggleRegion(region)} aria-pressed={active} className={`chip px-2.5 py-1.5 text-[10.5px] transition-colors ${active ? 'chip-amber' : 'hover:border-amber/50'}`}>
                        {region}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded border border-line bg-paper/50 p-4">
                <p className="mono-label">Signal weights</p>
                <div className="mt-3 grid gap-x-6 gap-y-3.5 sm:grid-cols-2">
                  {WEIGHT_META.map(({ key, label }) => (
                    <div key={key} className="slider-row">
                      <div className="flex items-baseline justify-between">
                        <label htmlFor={`new-${key}`} className="text-[12px] text-ink">{label}</label>
                        <span className="font-mono text-[11px] text-amber">{form.weights[key]}</span>
                      </div>
                      <input id={`new-${key}`} type="range" min="0" max="100" step="1" value={form.weights[key]} onChange={(event) => setForm({ ...form, weights: { ...form.weights, [key]: Number(event.target.value) } })} className="mt-2 w-full" />
                    </div>
                  ))}
                </div>
              </div>

              {error && <p className="rounded border border-crimson/40 bg-crimson/10 px-3 py-2 text-[12px] text-crimson" role="alert">{error}</p>}
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-line px-5 py-4 sm:flex-row sm:justify-end">
              <button type="button" onClick={onClose} className="btn" disabled={submitting}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? 'Saving persona…' : 'Save persona & apply'}</button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
