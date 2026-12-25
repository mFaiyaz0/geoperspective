import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, ChevronLeft, ChevronRight, ExternalLink, Globe2, Newspaper, RefreshCw, Sparkles } from 'lucide-react';
import api from '../services/api.js';
import { EmptyState, ErrorPanel, LoadingBlock, PageHeader, formatDate } from '../components/ui/Primitives.jsx';

function splitSentences(text) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const matches = clean.match(/[^.!?]+[.!?]+/g);
  if (matches && matches.length) return matches.map((s) => s.trim()).filter(Boolean);
  return [clean];
}

function buildPanels(article) {
  const sentences = splitSentences(article?.content || article?.description || '');
  const chunks = [];
  for (let i = 0; i < sentences.length; i += 2) {
    chunks.push(sentences.slice(i, i + 2).join(' '));
  }
  const panels = [
    {
      kind: 'cover',
      text: article?.title || 'Untitled story',
      image: article?.image,
    },
    ...chunks.slice(0, 6).map((chunk) => ({ kind: 'story', text: chunk, image: null })),
    {
      kind: 'end',
      text: `Read the full report at ${article?.source || 'the original source'}.`,
      image: null,
    },
  ];
  return panels;
}

function Panel({ panel, index, total }) {
  return (
    <motion.div
      key={`${panel.kind}-${index}`}
      initial={{ opacity: 0, x: 36, rotate: 1 }}
      animate={{ opacity: 1, x: 0, rotate: 0 }}
      exit={{ opacity: 0, x: -36, rotate: -1 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="relative mx-auto w-full max-w-[520px] overflow-hidden rounded border-4 border-ink bg-paper shadow-[8px_8px_0_0_rgb(var(--ink))]"
    >
      <div className="relative aspect-[3/4] w-full">
        {panel.image && (
          <img
            src={panel.image}
            alt={panel.text}
            className="absolute inset-0 h-full w-full object-cover opacity-45"
            onError={(event) => { event.currentTarget.style.display = 'none'; }}
          />
        )}
        <div
          className="absolute inset-0 opacity-35"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(0,0,0,0.18) 1px, transparent 0)',
            backgroundSize: '12px 12px',
          }}
        />
        <div className="absolute left-3 top-3 rounded border border-ink/40 bg-paper/90 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.12em] text-ink">
          Panel {index + 1} / {total}
        </div>
        <div className="absolute bottom-4 left-4 right-4">
          <div className="relative inline-block max-w-full rounded-2xl border-2 border-ink bg-paper px-4 py-3 text-[14px] leading-snug text-ink shadow-[4px_4px_0_0_rgb(var(--ink))]">
            {panel.text}
            <span className="absolute -bottom-2 left-6 h-4 w-4 rotate-45 border-b-2 border-r-2 border-ink bg-paper" />
          </div>
        </div>
        {panel.kind === 'cover' && (
          <div className="absolute right-4 top-4 rotate-[-6deg] rounded border-2 border-accent bg-accent px-2 py-1 font-display text-[11px] font-bold uppercase tracking-[0.1em] text-paper">
            New episode
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default function MangaNewsPage() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [episodeIndex, setEpisodeIndex] = useState(0);
  const [panelIndex, setPanelIndex] = useState(0);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await api.getNews({ category: 'politics', pageSize: 12 });
      setArticles(result.articles || []);
      setEpisodeIndex(0);
      setPanelIndex(0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const article = articles[episodeIndex] || null;
  const panels = useMemo(() => (article ? buildPanels(article) : []), [article]);

  useEffect(() => { setPanelIndex(0); }, [episodeIndex]);

  const nextPanel = () => {
    if (panelIndex < panels.length - 1) {
      setPanelIndex((value) => value + 1);
      return;
    }
    if (episodeIndex < articles.length - 1) {
      setEpisodeIndex((value) => value + 1);
    }
  };

  const prevPanel = () => {
    if (panelIndex > 0) {
      setPanelIndex((value) => value - 1);
      return;
    }
    if (episodeIndex > 0) {
      setEpisodeIndex((value) => value - 1);
      setPanelIndex(panels.length ? panels.length - 1 : 0);
    }
  };

  if (loading) return <LoadingBlock label="Drawing the manga news desk…" rows={6} />;
  if (error) return <ErrorPanel message={error} onRetry={load} title="Manga news unavailable" />;
  if (!articles.length) return <EmptyState title="No news to draw" body="Refresh the live news feed to load stories for the manga desk." action={<button type="button" onClick={load} className="btn btn-primary">Refresh</button>} />;

  const panel = panels[panelIndex] || panels[0];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Manga news · read the headlines as a comic"
        title="Manga News Desk"
        subtitle="Live news, redrawn as a comic. Pick an episode, read each panel, and move to the next story when the chapter ends."
        actions={
          <button type="button" onClick={load} className="btn">
            <RefreshCw size={13} /> Refresh episodes
          </button>
        }
      />

      <section className="panel overflow-hidden" aria-label="Episode selector">
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <div>
            <p className="eyebrow">Episodes</p>
            <h3 className="mt-0.5 font-serif text-[19px] font-semibold">Choose a story to read</h3>
          </div>
          <span className="font-mono text-[10px] text-faint">{articles.length} episodes</span>
        </div>
        <div className="flex gap-2 overflow-x-auto px-4 py-3">
          {articles.map((item, index) => (
            <button
              key={item.url || index}
              type="button"
              onClick={() => setEpisodeIndex(index)}
              className={`shrink-0 rounded border px-3 py-2 text-left transition-colors ${index === episodeIndex ? 'border-amber bg-amber/10 text-amber' : 'border-line text-muted hover:text-ink'}`}
            >
              <span className="block font-mono text-[9px] uppercase tracking-[0.1em]">Episode {index + 1}</span>
              <span className="mt-1 block max-w-[180px] truncate font-serif text-[12px] font-semibold">{item.title}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        <section aria-label="Comic reader" className="flex flex-col items-center gap-4">
          <AnimatePresence mode="wait">
            <Panel panel={panel} index={panelIndex} total={panels.length} />
          </AnimatePresence>

          <div className="flex w-full max-w-[520px] items-center justify-between gap-3">
            <button type="button" onClick={prevPanel} disabled={episodeIndex === 0 && panelIndex === 0} className="btn flex-1 justify-center">
              <ChevronLeft size={14} /> Previous
            </button>
            <span className="font-mono text-[10px] text-faint">{panelIndex + 1} / {panels.length}</span>
            <button type="button" onClick={nextPanel} disabled={episodeIndex === articles.length - 1 && panelIndex === panels.length - 1} className="btn btn-primary flex-1 justify-center">
              Next <ChevronRight size={14} />
            </button>
          </div>
        </section>

        <aside className="space-y-4 xl:sticky xl:top-[96px] xl:self-start">
          <div className="panel p-4">
            <p className="eyebrow flex items-center gap-1.5"><Sparkles size={11} /> Current episode</p>
            <h3 className="mt-1.5 font-serif text-[18px] font-semibold leading-snug">{article.title}</h3>
            <p className="mt-2 text-[12px] leading-relaxed text-muted">{article.description}</p>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[9px] uppercase tracking-[0.08em] text-faint">
              <span className="text-amber">{article.source}</span>
              {article.publishedAt && <span>{formatDate(article.publishedAt, { day: '2-digit', month: 'short' })}</span>}
            </div>
            <a href={article.url} target="_blank" rel="noreferrer noopener" className="btn mt-3 w-full justify-center">
              <Globe2 size={12} /> Read original <ExternalLink size={11} />
            </a>
          </div>

          <div className="panel p-4">
            <p className="eyebrow flex items-center gap-1.5"><BookOpen size={11} /> How to read</p>
            <ul className="mt-2.5 space-y-2 text-[12px] leading-relaxed text-muted">
              <li>Each article is one episode.</li>
              <li>Each panel shows one or two sentences.</li>
              <li>Use Next and Previous to turn pages.</li>
              <li>Open the original source for the full report.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
