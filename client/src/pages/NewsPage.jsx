import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Clock3, ExternalLink, Globe2, Newspaper, RefreshCw, Search } from 'lucide-react';
import api from '../services/api.js';
import { useApp } from '../context/AppContext.jsx';
import PersonaCorner from '../components/persona/PersonaCorner.jsx';
import { EmptyState, ErrorPanel, LoadingBlock, PageHeader, formatDate } from '../components/ui/Primitives.jsx';

const CATEGORIES = [
  'politics', 'general', 'world', 'technology', 'business', 'science', 'health', 'sports',
  'entertainment', 'finance', 'environment', 'programming', 'lifestyle',
  'travel', 'culture', 'education', 'security', 'energy',
];

const LANGUAGES = [
  { code: '', label: 'All languages' },
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Spanish' },
  { code: 'fr', label: 'French' },
  { code: 'de', label: 'German' },
  { code: 'it', label: 'Italian' },
  { code: 'pt', label: 'Portuguese' },
  { code: 'ru', label: 'Russian' },
  { code: 'zh', label: 'Chinese' },
  { code: 'ja', label: 'Japanese' },
  { code: 'ar', label: 'Arabic' },
  { code: 'hi', label: 'Hindi' },
  { code: 'tr', label: 'Turkish' },
];

function NewsImage({ src, alt }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-raised">
        <Newspaper size={28} className="text-faint" />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
    />
  );
}

export default function NewsPage() {
  const { currentPersona, personalizationEnabled } = useApp();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [debouncedQuery, setDebouncedQuery] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState('politics');
  const [filtersTouched, setFiltersTouched] = useState(false);
  const [language, setLanguage] = useState('');
  const [country, setCountry] = useState('');
  const [imagesOnly, setImagesOnly] = useState(false);
  const [lastFetched, setLastFetched] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 450);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const q = searchParams.get('q') || '';
    setQuery(q);
    setDebouncedQuery(q);
  }, [searchParams]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await api.getNews({
        q: debouncedQuery || undefined,
        category: category || undefined,
        language,
        country: country.trim() || undefined,
        pageSize: 20,
        imagesOnly,
        personaId: personalizationEnabled && currentPersona ? currentPersona.id : undefined,
      });
      const incoming = result.articles || [];
      setArticles(incoming);
      setLastFetched(result.fetchedAt);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [debouncedQuery, category, language, country, imagesOnly, personalizationEnabled, currentPersona?.id]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!autoRefresh) return undefined;
    const interval = setInterval(load, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, [autoRefresh, load]);

  useEffect(() => {
    if (filtersTouched || !personalizationEnabled || !currentPersona) return;
    const cats = currentPersona.dataVector?.newsCategories || [];
    if (cats.length) setCategory(cats[0]);
  }, [currentPersona, personalizationEnabled, filtersTouched]);

  const personaScore = (article) => {
    if (!personalizationEnabled || !currentPersona) return 0;
    const dv = currentPersona.dataVector || {};
    const text = [article.title, article.description, (article.categories || []).join(' '), article.source]
      .join(' ').toLowerCase();
    let score = 0;
    for (const topic of [...(dv.topics || []), ...(dv.interests || [])]) {
      if (topic && text.includes(String(topic).toLowerCase())) score += 4;
    }
    for (const cat of dv.newsCategories || []) {
      if ((article.categories || []).some((c) => String(c).toLowerCase() === String(cat).toLowerCase())) score += 3;
    }
    for (const want of dv.wants || []) {
      for (const word of String(want).toLowerCase().split(/\s+/)) {
        if (word.length > 3 && text.includes(word)) score += 1;
      }
    }
    for (const region of dv.regions || []) {
      if (region && text.includes(String(region).toLowerCase())) score += 1;
    }
    for (const type of dv.contentTypes || []) {
      const typeWords = String(type).toLowerCase().split(/\s+/);
      for (const word of typeWords) {
        if (word.length > 3 && text.includes(word)) score += 1;
      }
    }
    const published = new Date(article.publishedAt);
    if (!Number.isNaN(published.getTime())) {
      const ageHours = (Date.now() - published.getTime()) / 3600000;
      score += Math.max(0, 3 - ageHours / 24);
    }
    return score;
  };

  const rankedArticles = useMemo(() => {
    if (!personalizationEnabled || !currentPersona || debouncedQuery) return articles;
    return [...articles].sort((a, b) => personaScore(b) - personaScore(a) || new Date(b.publishedAt) - new Date(a.publishedAt));
  }, [articles, personalizationEnabled, currentPersona, debouncedQuery]);

  const topRecommended = useMemo(() => {
    if (!personalizationEnabled || !currentPersona) return new Set();
    const scored = articles.map((article, index) => ({ index, score: personaScore(article) }));
    scored.sort((a, b) => b.score - a.score);
    return new Set(scored.filter((item) => item.score > 0).slice(0, 3).map((item) => articles[item.index]?.url || articles[item.index]?.id));
  }, [articles, personalizationEnabled, currentPersona]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Live news desk · Currents News API"
        title="Real-time headlines from the open web."
        subtitle="Fresh articles, images, sources and timestamps from 150,000+ publishers. Articles may arrive in any language and are translated to English on the server. The API key stays on the GeoPerspective server; this page only calls /api/news. Free tier: 250 requests/day, 20 articles/request."
        actions={
          <>
            <button type="button" onClick={load} disabled={loading} className="btn">
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Refresh
            </button>
            <label className="flex items-center gap-2 rounded border border-line bg-surface px-3 py-2 font-mono text-[9.5px] uppercase tracking-[0.08em] text-muted">
              <input type="checkbox" checked={autoRefresh} onChange={(event) => setAutoRefresh(event.target.checked)} className="h-3.5 w-3.5 accent-amber" />
              Auto 10m
            </label>
          </>
        }
      />

      {error && <ErrorPanel message={error} onRetry={load} title="News signal interrupted" />}

      <section className="panel p-4">
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_180px_150px_120px_auto]">
          <div className="relative">
            <Search size={13} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
            <input
              value={query}
              onChange={(event) => { setQuery(event.target.value); setFiltersTouched(true); }}
              placeholder="Search headlines, topics, companies…"
              className="input !pl-8"
              aria-label="Search live news"
            />
          </div>
          <select value={category} onChange={(event) => { setCategory(event.target.value); setFiltersTouched(true); }} className="select" aria-label="Filter by category">
            {CATEGORIES.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
          <select value={language} onChange={(event) => setLanguage(event.target.value)} className="select" aria-label="Filter by language">
            {LANGUAGES.map((item) => (
              <option key={item.code} value={item.code}>{item.label}</option>
            ))}
          </select>
          <input
            value={country}
            onChange={(event) => setCountry(event.target.value.toUpperCase().slice(0, 2))}
            placeholder="CC"
            className="input text-center uppercase"
            aria-label="Filter by two-letter country code"
            maxLength={2}
          />
          <label className="flex items-center justify-center gap-2 rounded border border-line bg-paper px-3 py-2 font-mono text-[9.5px] uppercase tracking-[0.08em] text-muted">
            <input type="checkbox" checked={imagesOnly} onChange={(event) => setImagesOnly(event.target.checked)} className="h-3.5 w-3.5 accent-amber" />
            Images only
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[9.5px] uppercase tracking-[0.08em] text-faint">
          <span className="flex items-center gap-1.5">
            <Globe2 size={11} /> {rankedArticles.length} articles loaded
            {personalizationEnabled && currentPersona && <span>· ranked for {currentPersona.name}</span>}
            {lastFetched && <span>· updated {formatDate(lastFetched, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock3 size={11} /> Server cache: 5 minutes
          </span>
        </div>
      </section>

      {loading && !articles.length ? (
        <LoadingBlock label="Pulling live headlines and images…" rows={6} />
      ) : rankedArticles.length === 0 ? (
        <EmptyState
          title="No headlines match those filters"
          body="Try a broader category, another language, or clear the search. The Currents free tier returns the most recent 7–30 days depending on the endpoint."
          action={<button type="button" onClick={load} className="btn btn-sm">Retry request</button>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {rankedArticles.map((article) => (
            <article key={article.id || article.url} className="group overflow-hidden border border-ink/25 bg-surface transition-colors hover:border-accent">
              <div className="aspect-[16/9] overflow-hidden border-b border-ink/20 bg-raised">
                <NewsImage src={article.image} alt={article.title} />
              </div>
              <div className="space-y-3 p-4">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[9px] uppercase tracking-[0.08em] text-faint">
                  <span className="truncate font-bold text-accent">{article.source}</span>
                  <span>·</span>
                  <span>{formatDate(article.publishedAt, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                  {article.translated && (
                    <>
                      <span>·</span>
                      <span className="text-emerald">Translated from {article.language}</span>
                    </>
                  )}
                  {!article.translated && article.language && article.language !== 'en' && (
                    <>
                      <span>·</span>
                      <span>{article.language}</span>
                    </>
                  )}
                </div>
                <h2 className="font-display text-[19px] font-bold leading-[1.25] text-ink">
                  <Link to={`/news/read?url=${encodeURIComponent(article.url)}`} className="transition-colors hover:text-accent">
                    {article.title}
                  </Link>
                </h2>
                {article.description && (
                  <p className="line-clamp-3 text-[12.5px] leading-relaxed text-muted">{article.description}</p>
                )}
                {topRecommended.has(article.url || article.id) && (
                  <span className="chip chip-amber !normal-case">Recommended for you</span>
                )}
                {article.categories?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {article.categories.slice(0, 4).map((cat) => (
                      <span key={cat} className="chip chip-sand">{cat}</span>
                    ))}
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-faint">Progressive knowledge · 5 / 10 / 20 min</span>
                  <Link
                    to={`/news/read?url=${encodeURIComponent(article.url)}`}
                    className="inline-flex items-center gap-1.5 font-sans text-[10px] font-bold uppercase tracking-[0.1em] text-accent hover:underline"
                  >
                    Read here <ExternalLink size={11} />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      <PersonaCorner />
    </div>
  );
}
