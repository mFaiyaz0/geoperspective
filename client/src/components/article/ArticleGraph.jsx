import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { forceCenter, forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY } from 'd3-force';
import { ArrowLeft, ExternalLink, Globe2, Info, RefreshCw, Waypoints } from 'lucide-react';
import { ErrorPanel, LoadingBlock, PageHeader } from '../ui/Primitives.jsx';
import { EDGE_STYLE, NODE_META } from '../../utils/constants.js';
import { useArticle, useArticleMemo, useCoverage } from './articleUtils.js';

const VIEW_W = 920;
const VIEW_H = 560;
const truncate = (text, max = 28) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);
const radiusFor = (node) => (node.type === 'event' ? 24 : node.type === 'stakeholder' ? 17 : node.type === 'evidence' ? 15 : 13);

function buildGraph(article, memo, coverage) {
  const nodes = [];
  const edges = [];
  const nodeIds = new Set();
  const addNode = (node) => {
    if (nodeIds.has(node.id)) return;
    nodeIds.add(node.id);
    nodes.push(node);
  };
  const addEdge = (source, target, type, label) => {
    if (source === target) return;
    edges.push({ source, target, type, label });
  };

  addNode({
    id: 'article',
    nodeId: 'article',
    type: 'event',
    label: truncate(article.title, 34),
    description: article.description || 'The selected news article.',
    fullTitle: article.title,
    url: article.url,
  });

  memo.actors.slice(0, 5).forEach((actor, i) => {
    const id = `actor-${i}`;
    addNode({ id, nodeId: id, type: 'stakeholder', label: actor, description: `${actor} is mentioned in the article.` });
    addEdge('article', id, 'involves', 'mentions');
  });

  memo.keywords.slice(0, 6).forEach((word, i) => {
    const id = `topic-${i}`;
    addNode({ id, nodeId: id, type: 'historical', label: word, description: `Frequent term in the selected article and its coverage.` });
    addEdge('article', id, 'involves', 'repeats');
  });

  coverage.items.slice(0, 5).forEach((item, i) => {
    const id = `coverage-${i}`;
    addNode({
      id,
      nodeId: id,
      type: 'evidence',
      label: truncate(item.title || item.source, 28),
      description: `${item.source}${item.publishedAt ? ` · ${new Date(item.publishedAt).toDateString()}` : ''}. ${item.description || ''}`.trim(),
      url: item.url,
    });
    addEdge('article', id, 'evidences', 'related coverage');
    const haystack = `${item.title || ''} ${item.description || ''}`.toLowerCase();
    memo.keywords.slice(0, 6).forEach((word, j) => {
      if (haystack.includes(word.toLowerCase())) addEdge(id, `topic-${j}`, 'supports', `mentions ${word}`);
    });
  });

  return { nodes, edges };
}

export default function ArticleGraph({ url }) {
  const { article, loading, error, retry } = useArticle(url);
  const coverage = useCoverage(article, url);
  const memo = useArticleMemo(article);
  const [selectedId, setSelectedId] = useState(null);
  const [reload, setReload] = useState(0);
  const [, setTick] = useState(0);
  const nodesRef = useRef([]);
  const edgesRef = useRef([]);
  const simulationRef = useRef(null);

  const graphData = useMemo(() => {
    if (!article || !memo) return null;
    return buildGraph(article, memo, coverage);
  }, [article, memo, coverage]);

  useEffect(() => {
    if (!graphData) return undefined;
    setSelectedId(null);
    const nodes = graphData.nodes.map((node) => ({ ...node }));
    const edges = graphData.edges.map((edge) => ({ ...edge }));
    nodesRef.current = nodes;
    edgesRef.current = edges;

    const simulation = forceSimulation(nodes)
      .force('link', forceLink(edges).id((d) => d.id).distance((d) => (d.type === 'evidences' ? 150 : 115)).strength(0.42))
      .force('charge', forceManyBody().strength(-650).distanceMin(32).distanceMax(500))
      .force('center', forceCenter(VIEW_W / 2, VIEW_H / 2))
      .force('collide', forceCollide().radius((d) => radiusFor(d) + 30).strength(0.95).iterations(2))
      .force('x', forceX(VIEW_W / 2).strength(0.05))
      .force('y', forceY(VIEW_H / 2).strength(0.06))
      .alphaDecay(0.035)
      .on('tick', () => {
        for (const node of nodes) {
          node.x = Math.min(VIEW_W - 60, Math.max(60, node.x));
          node.y = Math.min(VIEW_H - 46, Math.max(44, node.y));
        }
        setTick((t) => (t + 1) % 100000);
      });

    simulationRef.current = simulation;
    return () => {
      simulation.stop();
      simulationRef.current = null;
    };
  }, [graphData, reload]);

  if (loading) return <LoadingBlock label="Loading the selected article…" rows={5} />;
  if (error) return <ErrorPanel message={error} onRetry={retry} title="Article unavailable" />;
  if (!article) return null;

  const nodes = nodesRef.current;
  const edges = edgesRef.current;
  const selectedNode = nodes.find((node) => node.id === selectedId) || null;
  const markerColors = [...new Set(Object.values(EDGE_STYLE).map((style) => style.color))];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={`Peace Graph · article network · ${article.source}`}
        title={article.title}
        subtitle="A network built from the article you selected. It links the report to the actors it names, its key terms and related coverage from other outlets."
        actions={
          <>
            <Link to={`/news/read?url=${encodeURIComponent(url)}`} className="btn">
              <ArrowLeft size={13} /> Back to article
            </Link>
            <button type="button" onClick={() => setReload((n) => n + 1)} className="btn">
              <RefreshCw size={13} /> Reset graph
            </button>
          </>
        }
      />

      {coverage.loading && <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-faint">Adding related coverage to the graph…</p>}

      <div className="grid grid-cols-2 gap-px overflow-hidden rounded border border-line bg-line sm:grid-cols-4">
        {[
          ['Nodes in network', nodes.length],
          ['Typed relationships', edges.length],
          ['Actors detected', memo.actors.length],
          ['Related sources', coverage.items.length],
        ].map(([label, value]) => (
          <div key={label} className="bg-surface px-4 py-3">
            <p className="mono-label">{label}</p>
            <p className="mt-1 font-mono text-[22px] font-medium leading-none text-ink">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <section className="panel overflow-hidden" aria-label="Article network graph">
          <div className="relative">
            <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="h-auto w-full" role="img" aria-label="Network of actors, terms and coverage linked to the selected article">
              <defs>
                {markerColors.map((color) => (
                  <marker key={color} id={`article-arrow-${color.replace('#', '')}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
                    <path d="M 0 1 L 9 5 L 0 9 z" fill={color} />
                  </marker>
                ))}
              </defs>

              {edges.map((edge, i) => {
                const source = typeof edge.source === 'object' ? edge.source : nodes.find((n) => n.id === edge.source);
                const target = typeof edge.target === 'object' ? edge.target : nodes.find((n) => n.id === edge.target);
                if (!source || !target) return null;
                const style = EDGE_STYLE[edge.type] || EDGE_STYLE.involves;
                const dx = target.x - source.x;
                const dy = target.y - source.y;
                const len = Math.hypot(dx, dy) || 1;
                const ux = dx / len;
                const uy = dy / len;
                const x1 = source.x + ux * (radiusFor(source) + 2);
                const y1 = source.y + uy * (radiusFor(source) + 2);
                const x2 = target.x - ux * (radiusFor(target) + 5);
                const y2 = target.y - uy * (radiusFor(target) + 5);
                const active = selectedId && (source.id === selectedId || target.id === selectedId);
                return (
                  <line
                    key={i}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={style.color}
                    strokeWidth={active ? 2 : 1.1}
                    strokeDasharray={style.dash || undefined}
                    opacity={selectedId ? (active ? 0.95 : 0.16) : 0.55}
                    markerEnd={`url(#article-arrow-${style.color.replace('#', '')})`}
                  />
                );
              })}

              {nodes.map((node) => {
                const meta = NODE_META[node.type] || NODE_META.evidence;
                const r = radiusFor(node);
                const selected = node.id === selectedId;
                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x || VIEW_W / 2} ${node.y || VIEW_H / 2})`}
                    onClick={() => setSelectedId(node.id)}
                    className="cursor-pointer"
                    opacity={selectedId && !selected ? 0.72 : 1}
                  >
                    <circle r={r} fill={meta.color} fillOpacity={selected ? 0.34 : 0.16} stroke={meta.color} strokeWidth={selected ? 2.6 : 1.6} />
                    <circle r={Math.max(2.3, r * 0.2)} fill={meta.color} />
                    <text
                      y={r + 14}
                      textAnchor="middle"
                      fontFamily={node.type === 'event' ? 'Source Serif 4, serif' : 'Inter, sans-serif'}
                      fontSize={node.type === 'event' ? 11.5 : 9.6}
                      fontWeight={node.type === 'event' ? 600 : 500}
                      fill="rgb(var(--ink))"
                      style={{ paintOrder: 'stroke', stroke: 'rgb(var(--paper))', strokeWidth: 3.2, strokeLinejoin: 'round', pointerEvents: 'none' }}
                    >
                      {truncate(node.label, node.type === 'event' ? 30 : selected ? 32 : 24)}
                    </text>
                  </g>
                );
              })}
            </svg>
            <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap gap-x-3 gap-y-1.5 rounded border border-line bg-surface/92 px-3 py-2 backdrop-blur-sm">
              {Object.entries(NODE_META).map(([type, meta]) => (
                <span key={type} className="flex items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-[0.06em] text-muted">
                  <span className="h-2 w-2 rounded-full border" style={{ borderColor: meta.color, backgroundColor: `${meta.color}44` }} /> {meta.label}
                </span>
              ))}
            </div>
          </div>
        </section>

        <aside className="panel flex flex-col overflow-hidden xl:sticky xl:top-[96px] xl:self-start">
          <div className="border-b border-line px-4 py-3">
            <p className="eyebrow flex items-center gap-1.5"><Info size={11} /> Node inspector</p>
            {selectedNode ? (
              <>
                <div className="mt-2 flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: NODE_META[selectedNode.type]?.color || '#CD2529' }} />
                  <span className="mono-label" style={{ color: NODE_META[selectedNode.type]?.color }}>{NODE_META[selectedNode.type]?.label}</span>
                </div>
                <h2 className="mt-1.5 font-serif text-[21px] font-semibold leading-tight">{selectedNode.fullTitle || selectedNode.label}</h2>
                <p className="mt-2 text-[12.5px] leading-relaxed text-muted">{selectedNode.description}</p>
                {selectedNode.url && (
                  <a href={selectedNode.url} target="_blank" rel="noreferrer noopener" className="btn mt-3 w-full justify-center">
                    <Globe2 size={12} /> Open source <ExternalLink size={11} />
                  </a>
                )}
              </>
            ) : (
              <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
                Click any node to inspect it. The centre node is the article you selected. Red nodes are actors, green nodes are related coverage and grey nodes are key terms.
              </p>
            )}
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-4">
            <p className="eyebrow flex items-center gap-1.5"><Waypoints size={11} /> Actors named in the article</p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {memo.actors.map((actor) => <span key={actor} className="chip chip-amber">{actor}</span>)}
            </div>
            <p className="eyebrow mt-5">Key terms</p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {memo.keywords.map((word) => <span key={word} className="chip !normal-case">{word}</span>)}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
