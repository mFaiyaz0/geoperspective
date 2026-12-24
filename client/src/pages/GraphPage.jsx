import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { forceCenter, forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY } from 'd3-force';
import { ArrowRight, Crosshair, ExternalLink, Focus, Info, Minus, Plus, RefreshCw, Sparkles } from 'lucide-react';
import api from '../services/api.js';
import { useApp } from '../context/AppContext.jsx';
import { EDGE_STYLE, NODE_META } from '../utils/constants.js';
import { EmptyState, ErrorPanel, LoadingBlock, PageHeader, ScoreBar } from '../components/ui/Primitives.jsx';
import ArticleGraph from '../components/article/ArticleGraph.jsx';

const VIEW_W = 1000;
const VIEW_H = 680;

const truncate = (text, max = 28) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);
const radiusFor = (node) => (node.type === 'event' ? 23 : node.type === 'stakeholder' ? 17 : node.type === 'intervention' ? 15 : node.type === 'outcome' ? 14 : node.type === 'historical' ? 13 : 12);

function EventGraphPage() {
  const { events, eventsLoading, eventsError, refreshEvents } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [transform, setTransform] = useState({ x: 0, y: 0, k: 1 });
  const [, setTick] = useState(0);
  const svgRef = useRef(null);
  const simulationRef = useRef(null);
  const nodesRef = useRef([]);
  const linksRef = useRef([]);
  const dragRef = useRef(null);
  const panRef = useRef(null);

  const eventParam = searchParams.get('event');
  const nodeParam = searchParams.get('node');

  const selected = useMemo(() => {
    if (!eventParam) return events[0] || null;
    return events.find((event) => event.id === eventParam || event.slug === eventParam) || events[0] || null;
  }, [events, eventParam]);

  useEffect(() => {
    if (!selected) return;
    if (eventParam !== selected.id || (nodeParam && searchParams.get('event') !== selected.id)) {
      const next = { event: selected.id };
      if (nodeParam) next.node = nodeParam;
      setSearchParams(next, { replace: true });
    }
  }, [selected, eventParam, nodeParam, searchParams, setSearchParams]);

  useEffect(() => {
    if (!selected) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    api
      .getGraph(selected.id)
      .then((res) => {
        if (!cancelled) setData(res);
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
    if (!data) return;
    const exists = nodeParam && data.nodes.some((n) => n.nodeId === nodeParam);
    setSelectedNodeId(exists ? nodeParam : null);
  }, [data, nodeParam]);

  useEffect(() => {
    if (!data) return;
    setTransform({ x: 0, y: 0, k: 1 });
    setHoveredId(null);

    const nodes = data.nodes.map((node) => ({ ...node, x: node.x, y: node.y }));
    const links = data.edges.map((edge) => ({ ...edge, source: edge.source, target: edge.target }));
    nodesRef.current = nodes;
    linksRef.current = links;

    const simulation = forceSimulation(nodes)
      .force('link', forceLink(links).id((d) => d.id).distance((d) => (d.type === 'involves' ? 185 : d.type === 'precedent_for' ? 155 : 135)).strength((d) => (d.type === 'involves' ? 0.14 : 0.48)))
      .force('charge', forceManyBody().strength(-980).distanceMin(38).distanceMax(640))
      .force('center', forceCenter(VIEW_W / 2, (VIEW_H - 48) / 2))
      .force('collide', forceCollide().radius((d) => radiusFor(d) + 36).strength(0.95).iterations(2))
      .force('x', forceX(VIEW_W / 2).strength(0.045))
      .force('y', forceY((VIEW_H - 48) / 2).strength(0.055))
      .alphaDecay(0.032)
      .on('tick', () => {
        for (const node of nodes) {
          node.x = Math.min(VIEW_W - 62, Math.max(62, node.x));
          node.y = Math.min(VIEW_H - 90, Math.max(52, node.y));
        }
        setTick((t) => (t + 1) % 100000);
      });

    simulationRef.current = simulation;
    return () => {
      simulation.stop();
      simulationRef.current = null;
    };
  }, [data]);

  const clientToSvg = useCallback((event) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const result = point.matrixTransform(ctm.inverse());
    return { x: result.x, y: result.y };
  }, []);

  useEffect(() => {
    const el = svgRef.current;
    if (!el || !data) return undefined;
    const onWheel = (event) => {
      event.preventDefault();
      const point = clientToSvg(event);
      setTransform((prev) => {
        const nextK = Math.min(2.4, Math.max(0.55, prev.k * (event.deltaY < 0 ? 1.13 : 0.885)));
        const ratio = nextK / prev.k;
        return { k: nextK, x: point.x - (point.x - prev.x) * ratio, y: point.y - (point.y - prev.y) * ratio };
      });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [data, clientToSvg]);

  const nodeParamUpdate = useCallback(
    (nodeId) => {
      setSelectedNodeId(nodeId);
      if (!selected) return;
      const next = { event: selected.id };
      if (nodeId) next.node = nodeId;
      setSearchParams(next, { replace: true });
    },
    [selected, setSearchParams]
  );

  const startNodeDrag = (event, node) => {
    event.stopPropagation();
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    nodeParamUpdate(node.nodeId);
    dragRef.current = { nodeId: node.id, moved: false };
    node.fx = node.x;
    node.fy = node.y;
    try { svgRef.current?.setPointerCapture(event.pointerId); } catch { /* ignore */ }
    simulationRef.current?.alphaTarget(0.22).restart();
  };

  const startPan = (event) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    const point = clientToSvg(event);
    panRef.current = { start: point, origX: transform.x, origY: transform.y, moved: false };
    try { svgRef.current?.setPointerCapture(event.pointerId); } catch { /* ignore */ }
  };

  const onPointerMove = (event) => {
    const view = clientToSvg(event);
    if (dragRef.current) {
      const node = nodesRef.current.find((n) => n.id === dragRef.current.nodeId);
      if (!node) return;
      node.fx = (view.x - transform.x) / transform.k;
      node.fy = (view.y - transform.y) / transform.k;
      dragRef.current.moved = true;
      simulationRef.current?.alphaTarget(0.22).restart();
      return;
    }
    if (panRef.current) {
      const dx = view.x - panRef.current.start.x;
      const dy = view.y - panRef.current.start.y;
      if (Math.abs(dx) + Math.abs(dy) > 1.4) panRef.current.moved = true;
      setTransform((prev) => ({ ...prev, x: panRef.current.origX + dx, y: panRef.current.origY + dy }));
    }
  };

  const onPointerUp = (event) => {
    if (dragRef.current) {
      const node = nodesRef.current.find((n) => n.id === dragRef.current.nodeId);
      if (node) {
        node.fx = null;
        node.fy = null;
      }
      dragRef.current = null;
      simulationRef.current?.alphaTarget(0);
      simulationRef.current?.alpha(0.35);
    }
    if (panRef.current) {
      const wasClick = !panRef.current.moved;
      panRef.current = null;
      if (wasClick) nodeParamUpdate(null);
    }
    try { svgRef.current?.releasePointerCapture(event.pointerId); } catch { /* ignore */ }
  };

  const resetView = (reheat = false) => {
    setTransform({ x: 0, y: 0, k: 1 });
    if (reheat && simulationRef.current) {
      simulationRef.current.alpha(0.85).restart();
    }
  };

  const selectNode = (nodeId) => nodeParamUpdate(nodeId);
  const onSelectEvent = (id) => navigate(`/graph?event=${id}`);

  if (eventsError && !events.length) return <ErrorPanel message={eventsError} onRetry={refreshEvents} />;
  if (eventsLoading && !events.length) return <LoadingBlock label="Loading event clusters…" rows={4} />;
  if (!selected) return <EmptyState title="No events available" body="Seed the repository to explore the Peace Solution Graph." />;

  const nodes = nodesRef.current;
  const links = linksRef.current;
  const edgesByNode = new Map();
  if (data) {
    for (const edge of data.edges) {
      for (const [a, b] of [[edge.source, edge.target], [edge.target, edge.source]]) {
        if (!edgesByNode.has(a)) edgesByNode.set(a, []);
        edgesByNode.get(a).push({ edge, otherId: b });
      }
    }
  }
  const selectedNode = data?.nodes.find((n) => n.nodeId === selectedNodeId) || null;
  const activeFocus = hoveredId || selectedNodeId;
  const neighbors = new Set();
  if (activeFocus && data) {
    neighbors.add(activeFocus);
    for (const edge of data.edges) {
      if (edge.source === activeFocus) neighbors.add(edge.target);
      if (edge.target === activeFocus) neighbors.add(edge.source);
    }
  }

  const markerColors = [...new Set(Object.values(EDGE_STYLE).map((style) => style.color))];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Peace Solution Graph explorer · six node types"
        title="Map the conflict. Then find the seams for peace."
        subtitle="An interactive network of events, stakeholders, historical precedents, evidence, interventions and potential outcomes. Hover a node to isolate its relationships; click to inspect; drag to rearrange; use ⌘K to jump to any node."
        actions={
          <>
            <select className="select !w-auto max-w-[340px]" value={selected.id} onChange={(e) => onSelectEvent(e.target.value)} aria-label="Select event graph">
              {events.map((event) => <option key={event.id} value={event.id}>{event.title}</option>)}
            </select>
            <button type="button" onClick={() => setReload((n) => n + 1)} className="btn"><RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Reload graph</button>
          </>
        }
      />

      {error && <ErrorPanel message={error} onRetry={() => setReload((n) => n + 1)} />}
      {loading && !data && <LoadingBlock label="Traversing stakeholders, precedents, evidence and interventions…" rows={6} />}

      {data && (
        <>
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded border border-line bg-line sm:grid-cols-4">
            {[
              ['Nodes in network', data.stats.nodeCount],
              ['Typed relationships', data.stats.edgeCount],
              ['Interventions', data.stats.interventionCount],
              ['Novel syntheses', data.stats.solutionCount],
            ].map(([label, value]) => (
              <div key={label} className="bg-surface px-4 py-3">
                <p className="mono-label">{label}</p>
                <p className="mt-1 font-mono text-[22px] font-medium leading-none text-ink">{value}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_370px]">
            <section className="panel min-w-0 overflow-hidden" aria-label="Peace Solution Graph canvas">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2.5">
                <p className="mono-label text-amber">{data.event.clusterId} <span className="normal-case tracking-normal text-faint">/ {data.event.title}</span></p>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => setTransform((prev) => ({ ...prev, k: Math.min(2.4, prev.k * 1.16) }))} className="btn btn-sm btn-ghost" aria-label="Zoom in" title="Zoom in"><Plus size={14} /></button>
                  <button type="button" onClick={() => setTransform((prev) => ({ ...prev, k: Math.max(0.55, prev.k * 0.86) }))} className="btn btn-sm btn-ghost" aria-label="Zoom out" title="Zoom out"><Minus size={14} /></button>
                  <button type="button" onClick={() => resetView(false)} className="btn btn-sm" title="Reset zoom and pan"><Crosshair size={12} /> Fit</button>
                  <button type="button" onClick={() => resetView(true)} className="btn btn-sm" title="Re-run force layout"><Focus size={12} /> Re-layout</button>
                </div>
              </div>

              <div className="dot-grid relative bg-paper">
                <svg
                  ref={svgRef}
                  viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
                  className="block h-[520px] w-full touch-none select-none sm:h-[600px] xl:h-[680px]"
                  role="img"
                  aria-label="Interactive force-directed peace solution graph"
                  onPointerDown={startPan}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={onPointerUp}
                >
                  <defs>
                    {markerColors.map((color) => (
                      <marker key={color} id={`arrow-${color.replace('#', '')}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
                        <path d="M 0 1 L 9 5 L 0 9 z" fill={color} />
                      </marker>
                    ))}
                    <radialGradient id="node-glow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#CD2529" stopOpacity="0.16" />
                      <stop offset="100%" stopColor="#CD2529" stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  <g transform={`translate(${transform.x} ${transform.y}) scale(${transform.k})`}>
                    {links.map((edge) => {
                      // d3-force mutates link.source/target from IDs into node objects after initialization.
                      const source = typeof edge.source === 'object' && edge.source ? edge.source : nodes.find((n) => n.id === edge.source);
                      const target = typeof edge.target === 'object' && edge.target ? edge.target : nodes.find((n) => n.id === edge.target);
                      if (!source || !target) return null;
                      const style = EDGE_STYLE[edge.type] || EDGE_STYLE.involves;
                      const dx = target.x - source.x;
                      const dy = target.y - source.y;
                      const len = Math.hypot(dx, dy) || 1;
                      const ux = dx / len;
                      const uy = dy / len;
                      const rs = radiusFor(source) + 2;
                      const rt = radiusFor(target) + 5;
                      const x1 = source.x + ux * rs;
                      const y1 = source.y + uy * rs;
                      const x2 = target.x - ux * rt;
                      const y2 = target.y - uy * rt;
                      const connected = activeFocus && (source.id === activeFocus || target.id === activeFocus);
                      const dimmed = activeFocus && !connected;
                      const opacity = dimmed ? 0.07 : connected ? 0.95 : edge.type === 'involves' ? 0.32 : 0.48;
                      const strokeWidth = connected ? 1.9 : 1.05;
                      return (
                        <g key={edge.edgeId} pointerEvents="none">
                          <line
                            x1={x1} y1={y1} x2={x2} y2={y2}
                            stroke={style.color}
                            strokeWidth={strokeWidth}
                            strokeOpacity={opacity}
                            strokeDasharray={style.dash || undefined}
                            markerEnd={`url(#arrow-${style.color.replace('#', '')})`}
                            className={style.animated && !dimmed ? 'animate-pulsedash' : ''}
                          />
                          {connected && (
                            <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 5} textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8" fill={style.color} style={{ paintOrder: 'stroke', stroke: 'rgb(var(--paper))', strokeWidth: 3, strokeLinejoin: 'round' }}>
                              {truncate(edge.label, 24)}
                            </text>
                          )}
                        </g>
                      );
                    })}

                    {nodes.map((node) => {
                      const meta = NODE_META[node.type] || NODE_META.event;
                      const r = radiusFor(node);
                      const isSelected = selectedNodeId === node.nodeId;
                      const isHovered = hoveredId === node.nodeId;
                      const dimmed = activeFocus && !neighbors.has(node.nodeId);
                      const opacity = dimmed ? 0.14 : 1;
                      return (
                        <g
                          key={node.nodeId}
                          transform={`translate(${node.x} ${node.y})`}
                          opacity={opacity}
                          style={{ cursor: 'grab' }}
                          onPointerDown={(event) => startNodeDrag(event, node)}
                          onPointerEnter={() => setHoveredId(node.nodeId)}
                          onPointerLeave={() => setHoveredId((current) => (current === node.nodeId ? null : current))}
                        >
                          {(isSelected || isHovered) && <circle r={r + 10} fill={meta.color} fillOpacity={0.1} stroke={meta.color} strokeOpacity={0.32} strokeWidth={0.7} strokeDasharray="2 3" />}
                          {node.type === 'event' && <circle r={r + 5} fill="none" stroke={meta.color} strokeOpacity={0.32} strokeWidth={0.8} strokeDasharray="1 4" />}
                          <circle r={r} fill={meta.color} fillOpacity={isSelected ? 0.34 : 0.16} stroke={meta.color} strokeWidth={isSelected ? 2.4 : 1.35} />
                          <circle r={Math.max(2.3, r * 0.2)} fill={meta.color} />
                          {!dimmed && (
                            <text
                              y={r + 14}
                              textAnchor="middle"
                              fontFamily={node.type === 'event' ? 'Source Serif 4, serif' : 'Inter, sans-serif'}
                              fontSize={node.type === 'event' ? 11.5 : 9.4}
                              fontWeight={node.type === 'event' || node.type === 'stakeholder' || node.type === 'intervention' ? 600 : 500}
                              fill="rgb(var(--ink))"
                              style={{ paintOrder: 'stroke', stroke: 'rgb(var(--paper))', strokeWidth: 3.2, strokeLinejoin: 'round', pointerEvents: 'none' }}
                            >
                              {truncate(node.label, node.type === 'event' ? 30 : isSelected || isHovered ? 34 : 24)}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </g>
                </svg>

                <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap gap-x-3 gap-y-1.5 rounded border border-line bg-surface/92 px-3 py-2 backdrop-blur-sm sm:right-auto">
                  {Object.entries(NODE_META).map(([type, meta]) => (
                    <span key={type} className="flex items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-[0.06em] text-muted">
                      <span className="h-2 w-2 rounded-full border" style={{ borderColor: meta.color, backgroundColor: `${meta.color}44` }} /> {meta.label}
                    </span>
                  ))}
                  <span className="flex items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-[0.06em] text-amber"><span className="inline-block h-px w-4 border-t border-dashed border-amber" /> animated = diplomatic pathway</span>
                </div>
              </div>
            </section>

            <aside className="panel flex max-h-none flex-col overflow-hidden xl:sticky xl:top-[96px] xl:max-h-[calc(100vh-112px)] xl:self-start">
              <div className="shrink-0 border-b border-line px-4 py-3">
                <p className="eyebrow flex items-center gap-1.5"><Info size={11} /> Node inspector</p>
                {selectedNode ? (
                  <>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: NODE_META[selectedNode.type]?.color || '#CD2529' }} />
                      <span className="mono-label" style={{ color: NODE_META[selectedNode.type]?.color }}>{NODE_META[selectedNode.type]?.label}</span>
                    </div>
                    <h2 className="mt-1.5 font-serif text-[22px] font-semibold leading-tight">{selectedNode.label}</h2>
                    <p className="mt-2 text-[12.5px] leading-relaxed text-muted">{selectedNode.description}</p>
                  </>
                ) : (
                  <>
                    <h2 className="mt-2 font-serif text-[22px] font-semibold leading-tight">Inspect the network</h2>
                    <p className="mt-2 text-[12.5px] leading-relaxed text-muted">Click any node to see its relationships, evidence links and position in the peace architecture. Hover to dim everything outside its neighbourhood.</p>
                  </>
                )}
              </div>

              <div className="flex-1 overflow-y-auto">
                {selectedNode && (
                  <div className="space-y-5 border-b border-line px-4 py-4">
                    <p className="text-[13px] leading-relaxed text-ink/90">{selectedNode.detail}</p>

                    {Object.keys(selectedNode.attributes || {}).length > 0 && (
                      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded border border-line bg-line">
                        {Object.entries(selectedNode.attributes).map(([key, value]) => (
                          <div key={key} className="bg-paper/60 px-3 py-2">
                            <dt className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-faint">{key.replace(/([A-Z])/g, ' $1')}</dt>
                            <dd className="mt-1 break-words text-[11.5px] leading-snug text-ink">
                              {Array.isArray(value) ? value.join(' · ') : typeof value === 'boolean' ? (value ? 'Yes' : 'No') : String(value)}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    )}

                    <div>
                      <div className="flex items-center justify-between">
                        <p className="mono-label">Relationships</p>
                        <span className="font-mono text-[10px] text-amber">{edgesByNode.get(selectedNode.nodeId)?.length || 0}</span>
                      </div>
                      <div className="mt-2 space-y-1.5">
                        {(edgesByNode.get(selectedNode.nodeId) || []).map(({ edge, otherId }) => {
                          const other = data.nodes.find((n) => n.nodeId === otherId);
                          if (!other) return null;
                          const outgoing = edge.source === selectedNode.nodeId;
                          const style = EDGE_STYLE[edge.type] || EDGE_STYLE.involves;
                          return (
                            <button key={`${edge.edgeId}-${otherId}`} type="button" onClick={() => selectNode(otherId)} className="flex w-full items-start gap-2 rounded border border-line/80 bg-paper/40 px-2.5 py-2 text-left transition-colors hover:border-amber/50 hover:bg-raised">
                              <span className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: style.color }} />
                              <span className="min-w-0 flex-1">
                                <span className="block font-mono text-[8.5px] uppercase tracking-[0.08em]" style={{ color: style.color }}>
                                  {outgoing ? '→' : '←'} {edge.type.replace(/_/g, ' ')} · {edge.label}
                                </span>
                                <span className="mt-0.5 block truncate text-[12px] font-medium text-ink">{other.label}</span>
                              </span>
                              <ArrowRight size={12} className="mt-1 shrink-0 text-faint" />
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => selectNode(null)} className="btn btn-sm">Clear selection</button>
                      <button type="button" onClick={() => navigate(`/events/${data.event.slug}/perspectives`)} className="btn btn-sm">Compare narratives <ExternalLink size={11} /></button>
                    </div>
                  </div>
                )}

                <div className="px-4 py-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="eyebrow flex items-center gap-1.5 text-amber"><Sparkles size={11} /> Novel peace solution discovery</p>
                      <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">Adapted and combined interventions drawn from historical precedents and overlapping stakeholder interests.</p>
                    </div>
                  </div>
                  <div className="mt-3.5 space-y-3">
                    {data.novelSolutions.map((solution, index) => {
                      const involvesSelected = selectedNode && solution.nodeIds.includes(selectedNode.nodeId);
                      return (
                        <article key={solution.id} className={`rounded border p-3.5 transition-colors ${involvesSelected ? 'border-amber/60 bg-amber/[0.06]' : 'border-line bg-paper/45'}`}>
                          <div className="flex items-start gap-2.5">
                            <span className="font-mono text-[10px] text-amber">{String(index + 1).padStart(2, '0')}</span>
                            <div className="min-w-0 flex-1">
                              <h3 className="font-serif text-[17px] font-semibold leading-snug">{solution.title}</h3>
                              {involvesSelected && <span className="chip chip-amber mt-1.5">Uses selected node</span>}
                            </div>
                          </div>
                          <p className="mt-2 text-[12px] leading-relaxed text-muted">{solution.rationale}</p>
                          <div className="mt-2.5 border-l-2 border-amber/50 pl-2.5">
                            <p className="mono-label text-amber">Mechanism</p>
                            <p className="mt-1 text-[12px] leading-relaxed text-ink/85">{solution.mechanism}</p>
                          </div>
                          <div className="mt-3 grid grid-cols-2 gap-3">
                            <div>
                              <div className="flex justify-between font-mono text-[8.5px] uppercase tracking-[0.08em] text-faint"><span>Novelty</span><span className="text-ink">{solution.noveltyScore}</span></div>
                              <div className="mt-1"><ScoreBar value={solution.noveltyScore} color="bg-amber" /></div>
                            </div>
                            <div>
                              <div className="flex justify-between font-mono text-[8.5px] uppercase tracking-[0.08em] text-faint"><span>Evidence</span><span className="text-ink">{solution.evidenceStrength}</span></div>
                              <div className="mt-1"><ScoreBar value={solution.evidenceStrength} color="bg-emerald" /></div>
                            </div>
                          </div>
                          <p className="mt-3 text-[11px] leading-snug text-faint"><span className="font-mono text-[8.5px] uppercase tracking-[0.08em]">Precedent:</span> {solution.precedent}</p>
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {solution.nodeIds.map((nodeId) => {
                              const node = data.nodes.find((n) => n.nodeId === nodeId);
                              if (!node) return null;
                              return (
                                <button key={nodeId} type="button" onClick={() => selectNode(nodeId)} className="chip !normal-case transition-colors hover:border-amber hover:text-amber" title={`Inspect ${node.label}`}>
                                  {truncate(node.label, 24)}
                                </button>
                              );
                            })}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}

export default function GraphPage() {
  const [searchParams] = useSearchParams();
  const articleUrl = searchParams.get('article');
  if (articleUrl) return <ArticleGraph url={articleUrl} />;
  return <EventGraphPage />;
}
