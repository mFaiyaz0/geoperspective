import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Globe2, Newspaper } from 'lucide-react';
import api from '../services/api.js';
import { EmptyState, ErrorPanel, LoadingBlock, PageHeader, formatDate } from '../components/ui/Primitives.jsx';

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

  useEffect(() => { load(); }, [load]);

  if (loading) return <LoadingBlock label="Loading article…" rows={6} />;
  if (error) return <ErrorPanel message={error} onRetry={load} title="Article unavailable" />;
  if (!article) return <EmptyState title="No article" body="The requested article could not be loaded." />;

  const paragraphs = (article.content || '')
    .split(/(?<=[.!?])\s+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 40);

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

      <div className="panel overflow-hidden">
        <ArticleImage src={article.image} alt={article.title} />
        <div className="space-y-4 p-5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[9.5px] uppercase tracking-[0.08em] text-faint">
            <span className="font-bold text-accent">{article.source}</span>
            {article.publishedAt && (
              <>
                <span>·</span>
                <span>{formatDate(article.publishedAt, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
              </>
            )}
            {article.fetchedAt && (
              <>
                <span>·</span>
                <span>Fetched {formatDate(article.fetchedAt, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
              </>
            )}
          </div>

          {paragraphs.length > 0 ? (
            <div className="space-y-4 text-[14px] leading-relaxed text-ink">
              {paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          ) : (
            <p className="text-[13px] text-muted">No readable text could be extracted from this source.</p>
          )}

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
        </div>
      </div>
    </div>
  );
}