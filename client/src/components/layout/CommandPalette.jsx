import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpenText, CornerDownLeft, Network, Search, UserRound, X } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import api from '../../services/api.js';

const NODE_COLORS = {
  event: 'text-amber', stakeholder: 'text-amber', historical: 'text-sand',
  evidence: 'text-emerald', intervention: 'text-orange', outcome: 'text-crimson',
};

export default function CommandPalette({ open, onClose }) {
  const navigate = useNavigate();
  const { events, personas, currentPersonaId, selectPersona } = useApp();
  const [query, setQuery] = useState('');
  const [nodes, setNodes] = useState([]);
  const [nodesLoading, setNodesLoading] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActive(0);
    let cancelled = false;
    setNodesLoading(true);
    api
      .searchGraph({ limit: 80 })
      .then((res) => {
        if (!cancelled) setNodes(res.results || []);
      })
      .catch(() => {
        if (!cancelled) setNodes([]);
      })
      .finally(() => {
        if (!cancelled) setNodesLoading(false);
      });
    const timer = setTimeout(() => inputRef.current?.focus(), 40);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const match = (...fields) => !q || fields.join(' ').toLowerCase().includes(q);
    const items = [];

    events.filter((e) => match(e.title, e.subtitle, e.clusterId, e.regionTags?.join(' '))).forEach((event) => {
      items.push({
        id: `event-${event.id}`, group: 'Events', label: event.title, sub: `${event.clusterId} · EIS ${event.importanceScore}`,
        icon: <BookOpenText size={15} />, tone: 'text-amber',
        action: () => navigate(`/events/${event.slug}/read`),
      });
    });

    personas.filter((p) => match(p.name, p.description)).forEach((persona) => {
      items.push({
        id: `persona-${persona.id}`, group: 'Personas', label: persona.name,
        sub: persona.id === currentPersonaId ? 'Active persona' : 'Switch personalisation lens',
        icon: <UserRound size={15} />, tone: 'text-emerald',
        action: () => {
          selectPersona(persona.id);
          navigate('/');
        },
      });
    });

    nodes.filter((node) => match(node.label, node.description, node.type, node.eventTitle)).forEach((node) => {
      items.push({
        id: `node-${node.id}`, group: 'Peace Graph nodes', label: node.label,
        sub: `${node.type} · ${node.eventTitle}`,
        icon: <Network size={15} />, tone: NODE_COLORS[node.type] || 'text-muted',
        action: () => navigate(`/graph?event=${node.eventId}&node=${node.nodeId}`),
      });
    });

    if (!q) {
      return [
        ...items.filter((i) => i.group === 'Events'),
        ...items.filter((i) => i.group === 'Personas'),
        ...items.filter((i) => i.group === 'Peace Graph nodes').slice(0, 8),
      ];
    }
    return items.slice(0, 30);
  }, [query, events, personas, nodes, currentPersonaId, selectPersona, navigate]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const el = listRef.current?.querySelector(`[data-index="${active}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [active, open]);

  const run = (item) => {
    if (!item) return;
    item.action();
    onClose();
  };

  const onKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((i) => (results.length ? (i + 1) % results.length : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((i) => (results.length ? (i - 1 + results.length) % results.length : 0));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      run(results[active]);
    }
  };

  let lastGroup = null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[70] flex items-start justify-center bg-ink/70 px-4 pt-[10vh] backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}>
          <motion.div
            className="w-full max-w-[650px] overflow-hidden rounded-md border border-line bg-surface "
            initial={{ opacity: 0, y: -10, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.99 }}
            transition={{ duration: 0.16 }}
            onMouseDown={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
          >
            <div className="flex items-center gap-3 border-b border-line px-4">
              <Search size={17} className="shrink-0 text-amber" />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Search events, switch personas, jump to any Peace Graph node…"
                className="h-14 w-full bg-transparent font-sans text-[14px] text-ink placeholder:text-faint focus:outline-none"
                aria-label="Command palette search"
              />
              <button type="button" onClick={onClose} className="flex h-6 w-6 shrink-0 items-center justify-center rounded border border-line text-faint hover:text-ink" aria-label="Close command palette">
                <X size={13} />
              </button>
            </div>

            <div ref={listRef} className="max-h-[56vh] overflow-y-auto py-2">
              {results.length === 0 && (
                <div className="px-5 py-10 text-center">
                  <p className="font-serif text-lg font-semibold">{nodesLoading ? 'Indexing the graph…' : 'No matching signal'}</p>
                  <p className="mt-1 text-[12px] text-muted">{nodesLoading ? 'Loading node labels and clusters.' : 'Try an event cluster, a persona name, or a node such as “hotline” or “finance”.'}</p>
                </div>
              )}
              {results.map((item, index) => {
                const showGroup = item.group !== lastGroup;
                lastGroup = item.group;
                return (
                  <div key={item.id}>
                    {showGroup && <p className="mono-label px-4 pb-1 pt-3">{item.group}</p>}
                    <button
                      type="button"
                      data-index={index}
                      onMouseEnter={() => setActive(index)}
                      onClick={() => run(item)}
                      className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors ${index === active ? 'bg-raised' : 'hover:bg-raised/50'}`}
                    >
                      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded border border-line bg-paper ${item.tone}`}>{item.icon}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium text-ink">{item.label}</span>
                        <span className="mt-0.5 block truncate font-mono text-[10px] text-faint">{item.sub}</span>
                      </span>
                      {index === active && <CornerDownLeft size={13} className="shrink-0 text-amber" />}
                    </button>
                  </div>
                );
              })}
            </div>
            <div className="flex items-center justify-between border-t border-line bg-paper/60 px-4 py-2 font-mono text-[9.5px] uppercase tracking-[0.1em] text-faint">
              <span>↑ ↓ navigate · ↵ open · esc close</span>
              <span>{personas.length} personas · {nodes.length} graph nodes indexed</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
