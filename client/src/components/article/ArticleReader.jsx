import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpenText, Check, Clock3, ExternalLink, Globe2 } from 'lucide-react';
import { ErrorPanel, LoadingBlock, PageHeader, formatDate } from '../ui/Primitives.jsx';
import { useArticle, useArticleMemo } from './articleUtils.js';

const DEPTHS = [
  { key: 'brief', layer: 'Layer 1', label: 'Brief', minutes: 5, blurb: 'Core facts and the main takeaway.' },
  { key: 'intermediate', layer: 'Layer 2', label: 'Explanatory', minutes: 10, blurb: 'Background, actors and implications.' },
  { key: 'extended', layer: 'Layer 3', label: 'Extended', minutes: 20, blurb: 'Full article text and deeper context.' },
];

function paragraphChunks(sentences) {
  const chunks = [];
  for (let i = 0; i < sentences.length; i += 4) {
    chunks.push(sentences.slice(i, i + 4).join(' '));
  }
  return chunks;
}

export default function ArticleReader({ url }) {
  const { article, loading, error, retry } = useArticle(url);
  const memo = useArticleMemo(article);
  const [depth, setDepth] = useState('brief');

  if (loading) return <LoadingBlock label="Opening the selected article…" rows={6} />;
  if (error) return <ErrorPanel message={error} onRetry={retry} title="Article unavailable" />;
  if (!article || !memo) return null;

  const activeDepth = DEPTHS.find((item) => item.key === depth) || DEPTHS[0];
  const sentences = memo.depth.layers[depth] || [];
  const paragraphs = paragraphChunks(sentences);
  const keyPoints = memo.depth.layers.brief.slice(0, 6);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`Reader · progressive reading · ${article.source}`}
        title={article.title}
        subtitle="Read the article you selected in three progressive layers: 5, 10 or 20 minutes."
        actions={
          <Link to={`/news/read?url=${encodeURIComponent(url)}`} className="btn">
            <ArrowLeft size={13} /> Back to article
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
                onClick={() => setDepth(item.key)}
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

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-[9.5px] uppercase tracking-[0.08em] text-faint">
        <span className="text-amber">{article.source}</span>
        {article.publishedAt && <span>{formatDate(article.publishedAt, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>}
        <span className="ml-auto flex items-center gap-1.5 text-muted"><BookOpenText size={11} /> {activeDepth.label} · ~{activeDepth.minutes} min read</span>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_280px]">
        <article className="panel min-w-0 overflow-hidden">
          <div className="space-y-4 p-5 sm:p-7">
            {article.description && (
              <p className="border-b border-line pb-4 font-serif text-[17px] italic leading-relaxed text-muted">{article.description}</p>
            )}
            <div className="space-y-4 text-[14px] leading-relaxed text-ink">
              {paragraphs.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
            </div>
            {depth === 'brief' && keyPoints.length > 0 && (
              <div className="mt-5 rounded border border-line bg-paper/70 p-4">
                <p className="mono-label">What you need to know</p>
                <ul className="mt-3 space-y-2.5">
                  {keyPoints.map((fact, i) => (
                    <li key={i} className="flex gap-2.5 font-sans text-[12.5px] leading-relaxed text-ink/90">
                      <Check size={13} className="mt-0.5 shrink-0 text-amber" />{fact}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </article>

        <aside className="space-y-4 xl:sticky xl:top-[96px] xl:self-start">
          <div className="panel p-4">
            <p className="eyebrow">This article</p>
            <h3 className="mt-1.5 font-serif text-[16px] font-semibold leading-snug">{article.title}</h3>
            <p className="mt-2 text-[11.5px] leading-snug text-faint">
              {memo.depth.total} sentences available. Showing {sentences.join(' ').split(/\s+/).filter(Boolean).length} words in this layer.
            </p>
            <div className="mt-3 space-y-2">
              {DEPTHS.map((item) => {
                const active = item.key === depth;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setDepth(item.key)}
                    className={`flex w-full items-center justify-between rounded border px-3 py-2 text-left transition-colors ${active ? 'border-amber/60 bg-amber/10 text-amber' : 'border-line text-muted hover:text-ink'}`}
                  >
                    <span className="text-[12px] font-medium">{item.label}</span>
                    <span className="font-mono text-[10px]">~{item.minutes}′</span>
                  </button>
                );
              })}
            </div>
          </div>
          <a
            href={article.url}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-1.5 font-sans text-[10px] font-bold uppercase tracking-[0.1em] text-faint hover:text-accent"
          >
            <Globe2 size={11} /> View original source <ExternalLink size={10} />
          </a>
        </aside>
      </div>
    </div>
  );
}
