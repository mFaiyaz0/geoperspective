import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, BookOpenText, Check, Clock3, Columns3, ExternalLink, FlaskConical, Globe2, MessageSquareText, Newspaper, RefreshCw, Waypoints } from 'lucide-react';
import api from '../services/api.js';
import { EmptyState, ErrorPanel, LoadingBlock, PageHeader, formatDate } from '../components/ui/Primitives.jsx';

const DEPTHS = [
  { key: 'brief', layer: 'Layer 1', label: 'Brief', minutes: 5, blurb: 'Core facts and the immediate takeaway.' },
  { key: 'intermediate', layer: 'Layer 2', label: 'Explanatory', minutes: 10, blurb: 'Background, stakeholders and implications.' },
  { key: 'extended', layer: 'Layer 3', label: 'Extended', minutes: 20, blurb: 'Full text and deeper analysis.' },
];

const STORY_TOOLS = [
  { to: '/perspectives', label: 'Perspectives', blurb: 'Compare how different countries frame this story.', icon: Columns3 },
  { to: '/reader', label: 'Reader', blurb: 'Read the story in progressive depth layers.', icon: BookOpenText },
  { to: '/graph', label: 'Peace Graph', blurb: 'Explore actors, precedents and possible outcomes.', icon: Waypoints },
  { to: '/scenarios', label: 'Scenarios', blurb: 'Test alternative paths and their consequences.', icon: FlaskConical },
  { to: '/ask', label: 'Ask the Archive', blurb: 'Ask questions about the evidence base.', icon: MessageSquareText },
];

function ArticleImage({ src, alt }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className="flex aspect-[16/9] w-full items-center justify-center bg-raised">
        <Newspaper size={36} className="text-faint" />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className="aspect-[16/9] w-full object-cover"
    />
  );
}

export default function NewsArticlePage() {
  const [searchParams] = useSearchParams();
  const url = searchParams.get('url') || '';
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [depth, setDepth] = useState('brief');
  const [related, setRelated] = useState([]);
  const [relatedLoading, setRelatedLoading] = useState(false);
  const [reload, setReload] = useState(0);

  const load = useCallback(async () => {
    if (!url) { setLoading(false); setError('No article URL provided.'); return; }
    setLoading(true);
    setError(null);
    try {
      const result = await api.getNewsArticle(url);
      setArticle(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [url]);

  useEffect(() => { load(); }, [load, reload]);

  useEffect(() => {
    if (!article?.title) return;
    let cancelled = false;
    setRelatedLoading(true);
    const keywords = article.title.split(/\s+/).slice(0, 6).join(' ');
    api
      .getNews({ q: keywords, pageSize: 12 })
      .then((res) => {
        if (cancelled) return;
        const filtered = (res.articles || []).filter((item) => item.url !== url).slice(0, 6);
        setRelated(filtered);
      })
      .catch(() => { if (!cancelled) setRelated([]); })
      .finally(() => { if (!cancelled) setRelatedLoading(false); });
    return () => { cancelled = true; };
  }, [article?.title, url]);

  const sentences = useMemo(() => {
    const text = article?.content || '';
    const matches = text.match(/[^.!?]+[.!?]+/g);
    if (matches && matches.length) return matches.map((s) => s.trim()).filter(Boolean);
    return text ? [text.trim()] : [];
  }, [article]);

  const total = sentences.length;
  const briefEnd = Math.max(3, Math.ceil(total * 0.25));
  const midEnd = Math.max(briefEnd + 2, Math.ceil(total * 0.6));

  const layerText = useMemo(() => {
    const brief = sentences.slice(0, briefEnd).join(' ');
    const intermediate = sentences.slice(0, midEnd).join(' ');
    const extended = sentences.join(' ');
    return { brief, intermediate, extended };
  }, [sentences, briefEnd, midEnd]);

  const activeDepth = DEPTHS.find((item) => item.key === depth) || DEPTHS[0];
  const currentText = layerText[depth] || '';
  const paragraphs = useMemo(() => {
    const matches = currentText.match(/[^.!?]+[.!?]+/g);
    const sents = matches && matches.length ? matches.map((s) => s.trim()).filter(Boolean) : [currentText];
    const chunks = [];
    for (let i = 0; i < sents.length; i += 4) {
      chunks.push(sents.slice(i, i + 4).join(' '));
    }
    return chunks.length ? chunks : [currentText];
  }, [currentText]);

  const keyPoints = useMemo(() => sentences.slice(0, Math.min(6, briefEnd)), [sentences, briefEnd]);

  const changeDepth = (next) => {
    if (next === depth) return;
    setDepth(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) return <LoadingBlock label="Loading article…" rows={6} />;
  if (error) return <ErrorPanel message={error} onRetry={() => setReload((n) => n + 1)} title="Article unavailable" />;
  if (!article) return <EmptyState title="No article" body="The requested article could not be loaded." />;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`Live news · ${article.source}`}
        title={article.title}
        subtitle={article.description}
        actions={
          <Link to="/news" className="btn">
            <ArrowLeft size={13} /> Back to news
          </Link>
        }
      />

      <section className="panel overflow-hidden" aria-label="Reading depth selector">
        <div className="border-b border-line px-5 py-3">
          <p className="eyebrow">Progressive knowledge depth</p>
          <h3 className="mt-0.5 font-serif text-[19px] font-semibold">Choose your reading depth: 5, 10, or 20 minutes</h3>
        </div>
        <div className="grid grid-cols-1 gap-px bg-line md:grid-cols-3">
          {DEPTHS.map((item) => {
            const active = item.key === depth;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => changeDepth(item.key)}
                aria-pressed={active}
                className={`group relative bg-surface px-4 py-4 text-left transition-colors sm:px-5 ${active ? 'bg-raised' : 'hover:bg-raised/50'}`}
              >
                <span className={`absolute inset-x-0 top-0 h-[2px] transition-colors ${active ? 'bg-amber' : 'bg-transparent group-hover:bg-line'}`} />
                <div className="flex items-center justify-between gap-2">
                  <span className={`font-mono text-[9.5px] uppercase tracking-[0.12em] ${active ? 'text-amber' : 'text-faint'}`}>{item.layer}</span>
                  <span className="flex items-center gap-1 font-mono text-[10px] text-muted"><Clock3 size={11} /> ~{item.minutes} min</span>
                </div>
                <p className={`mt-1.5 font-serif text-[19px] font-semibold ${active ? 'text-ink' : 'text-muted group-hover:text-ink'}`}>{item.label}</p>
                <p className="mt-1 text-[11.5px] leading-snug text-faint">{item.blurb}</p>
              </button>
            );
          })}
        </div>
      </section>

      <section className="panel overflow-hidden" aria-label="Story tools">
        <div className="border-b border-line px-5 py-3">
          <p className="eyebrow">Explore this news</p>
          <h3 className="mt-0.5 font-serif text-[19px] font-semibold">Go deeper with analysis tools</h3>
        </div>
        <div className="grid grid-cols-1 gap-px bg-line sm:grid-cols-2 xl:grid-cols-5">
          {STORY_TOOLS.map(({ to, label, blurb, icon: Icon }) => (
            <Link
              key={to}
              to={`${to}?article=${encodeURIComponent(url)}`}
              className="group flex flex-col gap-1.5 bg-surface px-4 py-4 transition-colors hover:bg-raised"
            >
              <span className="flex items-center gap-1.5 font-sans text-[11px] font-bold uppercase tracking-[0.1em] text-accent">
                <Icon size={13} className="opacity-80" /> {label}
              </span>
              <span className="text-[11.5px] leading-snug text-muted">{blurb}</span>
            </Link>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-[9.5px] uppercase tracking-[0.08em] text-faint">
        <span className="text-amber">{article.source}</span>
        {article.publishedAt && <span>{formatDate(article.publishedAt, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>}
        {article.fetchedAt && <span>Fetched {formatDate(article.fetchedAt, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>}
        <span className="ml-auto flex items-center gap-1.5 text-muted"><BookOpenText size={11} /> {activeDepth.label} · ~{activeDepth.minutes} min read</span>
      </div>

      <div className="panel overflow-hidden">
        <ArticleImage src={article.image} alt={article.title} />
        <div className="space-y-4 p-5">
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_260px]">
            <motion.article
              key={depth}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24 }}
              className="min-w-0"
            >
              <div className="space-y-4 text-[14px] leading-relaxed text-ink">
                {paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>

              {depth === 'brief' && keyPoints.length > 0 && (
                <div className="mt-6 grid gap-px overflow-hidden rounded border border-line bg-line sm:grid-cols-[1.5fr_1fr]">
                  <div className="bg-paper/70 p-4">
                    <p className="mono-label">What you need to know</p>
                    <ul className="mt-3 space-y-2.5">
                      {keyPoints.map((fact, i) => (
                        <li key={i} className="flex gap-2.5 font-sans text-[12.5px] leading-relaxed text-ink/90">
                          <Check size={13} className="mt-0.5 shrink-0 text-amber" />{fact}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-paper/70 p-4">
                    <p className="mono-label">Reading depth</p>
                    <div className="mt-3 space-y-2">
                      {DEPTHS.map((item) => (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => changeDepth(item.key)}
                          className={`flex w-full items-center justify-between rounded border px-3 py-2 text-left transition-colors ${item.key === depth ? 'border-amber/60 bg-amber/10 text-amber' : 'border-line text-muted hover:text-ink'}`}
                        >
                          <span className="text-[12px] font-medium">{item.label}</span>
                          <span className="font-mono text-[10px]">~{item.minutes}′</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </motion.article>

            <aside className="space-y-4 xl:sticky xl:top-[96px] xl:self-start">
              <div className="panel p-4">
                <p className="eyebrow">Progressive depth</p>
                <div className="mt-3 space-y-2.5">
                  {DEPTHS.map((item) => {
                    const active = item.key === depth;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => changeDepth(item.key)}
                        className={`flex w-full items-center justify-between rounded border px-3 py-2 text-left transition-colors ${active ? 'border-amber/60 bg-amber/10 text-amber' : 'border-line text-muted hover:text-ink'}`}
                      >
                        <span className="text-[12px] font-medium">{item.label}</span>
                        <span className="font-mono text-[10px]">~{item.minutes}′</span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-3 text-[11px] leading-snug text-faint">
                  {total} sentences available. Showing {currentText.split(/\s+/).filter(Boolean).length} words in this layer.
                </p>
              </div>

              <div className="border-t border-ink/15 pt-3">
                <a
                  href={article.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1.5 font-sans text-[10px] font-bold uppercase tracking-[0.1em] text-faint hover:text-accent"
                >
                  <Globe2 size={11} /> View original source <ExternalLink size={10} />
                </a>
              </div>
            </aside>
          </div>
        </div>
      </div>

      <section className="panel overflow-hidden" aria-label="Comparative coverage">
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <div>
            <p className="eyebrow">Comparative analysis</p>
            <h3 className="mt-0.5 font-serif text-[19px] font-semibold">How other sources covered this topic</h3>
          </div>
          <span className="font-mono text-[10px] text-faint">{related.length} sources</span>
        </div>
        {relatedLoading && <p className="px-5 py-4 text-[12px] text-faint">Loading comparative coverage…</p>}
        {!relatedLoading && related.length > 0 && (
          <div className="grid gap-px bg-line md:grid-cols-2 xl:grid-cols-3">
            {related.map((item) => (
              <article key={item.id || item.url} className="bg-surface px-4 py-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="eyebrow">{item.source}</p>
                    <h4 className="mt-1 font-serif text-[16px] font-bold leading-tight">{item.title}</h4>
                  </div>
                </div>
                {item.description && (
                  <p className="mt-2 line-clamp-3 text-[12px] leading-relaxed text-muted">{item.description}</p>
                )}
                <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[9px] uppercase tracking-[0.08em] text-faint">
                  {item.publishedAt && <span>{formatDate(item.publishedAt, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>}
                  {item.translated && <span className="text-emerald">Translated</span>}
                </div>
                <Link
                  to={`/news/read?url=${encodeURIComponent(item.url)}`}
                  className="mt-3 inline-flex items-center gap-1.5 font-sans text-[10px] font-bold uppercase tracking-[0.1em] text-accent hover:underline"
                >
                  Read here <ExternalLink size={11} />
                </Link>
              </article>
            ))}
          </div>
        )}
        {!relatedLoading && related.length === 0 && (
          <p className="px-5 py-4 text-[12px] text-faint">No comparative coverage found for this topic.</p>
        )}
      </section>

      <AnimatePresence />
    </div>
  );
}
