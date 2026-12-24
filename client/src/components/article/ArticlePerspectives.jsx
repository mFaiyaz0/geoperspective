import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowLeftRight, Columns3, ExternalLink, Globe2 } from 'lucide-react';
import { ErrorPanel, LoadingBlock, PageHeader, formatDate } from '../ui/Primitives.jsx';
import { extractKeywords, useArticle, useArticleMemo, useCoverage } from './articleUtils.js';

function termSet(text) {
  return new Set(
    String(text || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((word) => word.length > 4)
  );
}

export default function ArticlePerspectives({ url }) {
  const { article, loading, error, retry } = useArticle(url);
  const coverage = useCoverage(article, url);
  const memo = useArticleMemo(article);

  if (loading) return <LoadingBlock label="Loading the selected article and coverage…" rows={6} />;
  if (error) return <ErrorPanel message={error} onRetry={retry} title="Article unavailable" />;
  if (!article || !memo) return null;

  const chosenTerms = termSet(`${article.title} ${article.description}`);
  const coverageWithSignals = coverage.items.map((item) => {
    const terms = termSet(`${item.title} ${item.description}`);
    const shared = [...chosenTerms].filter((term) => terms.has(term)).length;
    return { ...item, shared };
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`Perspectives · how other outlets frame this story · ${article.source}`}
        title={article.title}
        subtitle="Compare how the chosen article and other outlets describe the same topic. Shared terms show where coverage overlaps; different wording shows where framing diverges."
        actions={
          <Link to={`/news/read?url=${encodeURIComponent(url)}`} className="btn">
            <ArrowLeft size={13} /> Back to article
          </Link>
        }
      />

      <section className="panel overflow-hidden">
        <div className="border-b border-line px-5 py-3">
          <p className="eyebrow flex items-center gap-1.5"><Columns3 size={11} /> Selected article · framing</p>
          <h3 className="mt-0.5 font-serif text-[19px] font-semibold">What this report emphasises</h3>
        </div>
        <div className="grid gap-5 p-5 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div className="min-w-0">
            <p className="eyebrow text-amber">{article.source}</p>
            <p className="mt-2 font-serif text-[16px] italic leading-relaxed text-ink/90">
              {article.description || article.title}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-[9.5px] uppercase tracking-[0.08em] text-faint">
              {article.publishedAt && <span>{formatDate(article.publishedAt, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>}
              <a href={article.url} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 hover:text-accent">
                <Globe2 size={11} /> Open original <ExternalLink size={10} />
              </a>
            </div>
          </div>
          <div className="border-t border-line pt-4 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
            <p className="mono-label">Key terms in this report</p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {memo.keywords.map((word) => <span key={word} className="chip !normal-case">{word}</span>)}
            </div>
            <p className="mono-label mt-4">Actors and themes detected</p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {memo.actors.map((actor) => <span key={actor} className="chip chip-amber">{actor}</span>)}
            </div>
          </div>
        </div>
      </section>

      <section className="panel overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <div>
            <p className="eyebrow">Comparative framing</p>
            <h3 className="mt-0.5 font-serif text-[19px] font-semibold">How other sources covered this topic</h3>
          </div>
          <span className="font-mono text-[10px] text-faint">{coverage.items.length} sources</span>
        </div>
        {coverage.loading && <p className="px-5 py-4 text-[12px] text-faint">Loading comparative coverage…</p>}
        {!coverage.loading && coverageWithSignals.length > 0 && (
          <div className="grid gap-px bg-line md:grid-cols-2 xl:grid-cols-3">
            {coverageWithSignals.map((item) => (
              <article key={item.id || item.url} className="bg-surface px-4 py-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="eyebrow">{item.source}</p>
                  {item.shared > 0 && (
                    <span className="chip chip-emerald flex items-center gap-1"><ArrowLeftRight size={10} /> {item.shared} shared terms</span>
                  )}
                </div>
                <h4 className="mt-1.5 font-serif text-[16px] font-bold leading-tight">{item.title}</h4>
                {item.description && (
                  <p className="mt-2 line-clamp-4 text-[12px] leading-relaxed text-muted">{item.description}</p>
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
        {!coverage.loading && coverage.items.length === 0 && (
          <p className="px-5 py-4 text-[12px] text-faint">No other coverage found for this topic right now. The selected article framing is shown above.</p>
        )}
      </section>
    </div>
  );
}
