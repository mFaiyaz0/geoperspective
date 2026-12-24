import { useEffect, useMemo, useState } from 'react';
import api from '../../services/api.js';

const STOPWORDS = new Set(
  `a an the and or but if then than that this those these is are was were be been being am do does did doing have has had having i me my we our you your they them their it its of in on at to for from by with about into over after before under between during without within across per as so such no not only own same too very can will just should now what which who whom whose when where why how all any both each few more most other some could would may might must shall tell explain describe give show compare please current currently latest recent said says say also new news report reports reported according article story`.split(/\s+/)
);

const ACTOR_PATTERNS = [
  ['United States', /\b(united states|u\.s\.?|usa|washington|white house|american|americans)\b/i],
  ['India', /\b(india|indian|new delhi|delhi)\b/i],
  ['China', /\b(china|chinese|beijing|prc)\b/i],
  ['Russia', /\b(russia|russian|moscow|kremlin)\b/i],
  ['European Union', /\b(european union|eu|brussels|europe|european)\b/i],
  ['United Kingdom', /\b(united kingdom|uk|britain|british|london)\b/i],
  ['Ukraine', /\b(ukraine|ukrainian|kyiv|kiev)\b/i],
  ['Israel', /\b(israel|israeli|jerusalem|tel aviv)\b/i],
  ['Gaza', /\b(gaza|gazan|hamas)\b/i],
  ['Iran', /\b(iran|iranian|tehran)\b/i],
  ['NATO', /\b(nato|alliance)\b/i],
  ['United Nations', /\b(united nations|un|\bunsc\b|security council)\b/i],
  ['Taiwan', /\b(taiwan|taiwanese|taipei)\b/i],
  ['Japan', /\b(japan|japanese|tokyo)\b/i],
  ['Middle East', /\b(middle east|red sea|strait of hormuz|suez)\b/i],
  ['Africa', /\b(africa|african)\b/i],
  ['Ukraine war', /\b(war|invasion|ceasefire|peace talks|peace plan)\b/i],
  ['Climate', /\b(climate|carbon|emissions|renewable|energy transition)\b/i],
  ['Trade', /\b(tariff|tariffs|trade war|sanctions|export controls)\b/i],
  ['Nuclear', /\b(nuclear|atomic|missile|missiles|deterrence)\b/i],
];

export function splitSentences(text) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const matches = clean.match(/[^.!?]+[.!?]+/g);
  if (matches && matches.length) return matches.map((s) => s.trim()).filter((s) => s.length > 8);
  return [clean];
}

export function buildDepthLayers(article) {
  const sentences = splitSentences(article?.content || article?.description || '');
  const total = sentences.length;
  const briefEnd = Math.max(1, Math.ceil(total * 0.25));
  const midEnd = Math.max(briefEnd + 1, Math.ceil(total * 0.6));
  return {
    sentences,
    total,
    briefEnd,
    midEnd,
    layers: {
      brief: sentences.slice(0, briefEnd),
      intermediate: sentences.slice(0, midEnd),
      extended: sentences,
    },
  };
}

export function extractKeywords(article, limit = 8) {
  const hasSummary = (article?.description || '').trim().length > 40;
  const text = hasSummary
    ? `${article?.title || ''} ${article?.title || ''} ${article?.description || ''}`
    : `${article?.title || ''} ${article?.title || ''} ${(article?.content || '').slice(0, 1800)}`;
  const counts = new Map();
  for (const raw of text.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/)) {
    if (raw.length < 4 || STOPWORDS.has(raw) || /^\d+$/.test(raw)) continue;
    counts.set(raw, (counts.get(raw) || 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([word]) => word);
}

export function detectActors(article) {
  const hasSummary = (article?.description || '').trim().length > 40;
  const text = hasSummary
    ? `${article?.title || ''} ${article?.description || ''}`
    : `${article?.title || ''} ${(article?.content || '').slice(0, 2000)}`;
  const found = ACTOR_PATTERNS.filter(([, pattern]) => pattern.test(text)).map(([name]) => name);
  return found.length ? found : ['Main parties in the report', 'Affected communities'];
}

export function useArticle(url) {
  const [state, setState] = useState({ loading: Boolean(url), error: null, article: null });
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (!url) {
      setState({ loading: false, error: 'No article was selected.', article: null });
      return undefined;
    }
    let cancelled = false;
    setState((prev) => ({ ...prev, loading: true, error: null }));
    api
      .getNewsArticle(url)
      .then((article) => {
        if (!cancelled) setState({ loading: false, error: null, article });
      })
      .catch((err) => {
        if (!cancelled) setState({ loading: false, error: err.message, article: null });
      });
    return () => { cancelled = true; };
  }, [url, reload]);

  return { ...state, retry: () => setReload((n) => n + 1) };
}

export function useCoverage(article, url) {
  const [state, setState] = useState({ loading: false, items: [] });
  const title = article?.title || '';

  useEffect(() => {
    if (!title) return undefined;
    let cancelled = false;
    setState({ loading: true, items: [] });
    const keywords = title.split(/\s+/).filter((word) => word.length > 2).slice(0, 6).join(' ');
    api
      .getNews({ q: keywords, pageSize: 12 })
      .then((res) => {
        if (cancelled) return;
        const items = (res.articles || []).filter((item) => item.url !== url).slice(0, 8);
        setState({ loading: false, items });
      })
      .catch(() => { if (!cancelled) setState({ loading: false, items: [] }); });
    return () => { cancelled = true; };
  }, [title, url]);

  return state;
}

export function articleCitation(article, excerpt, index = 1) {
  return {
    index,
    sourceName: article?.source || 'Live news source',
    sourceType: 'International News Media',
    excerpt: excerpt || article?.description || article?.title || '',
    url: article?.url,
    publishedAt: article?.publishedAt,
    reliability: 70,
    translationStatus: article?.translated ? 'machine_translated' : 'original',
  };
}

export function answerFromArticle(article, question) {
  const sentences = splitSentences(article?.content || article?.description || '');
  const tokens = String(question || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOPWORDS.has(word));

  if (!tokens.length || !sentences.length) {
    const fallback = sentences.slice(0, 3);
    return {
      answer: fallback.length
        ? `Here is what the article says: ${fallback.join(' ')} [1]`
        : 'This article has too little text to answer from. Open the original source to read it.',
      citations: fallback.length ? [articleCitation(article, fallback[0], 1)] : [],
      confidenceScore: fallback.length ? 40 : 10,
      matched: fallback.length,
    };
  }

  const scored = sentences.map((sentence, index) => {
    const lower = sentence.toLowerCase();
    let hits = 0;
    for (const token of tokens) {
      if (lower.includes(token)) hits += 1;
    }
    return { sentence, index, score: hits };
  });

  const best = scored.filter((item) => item.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);
  if (!best.length) {
    const fallback = sentences.slice(0, 2);
    return {
      answer: `The article does not address that directly. Here is the opening of the report: ${fallback.join(' ')} [1]`,
      citations: [articleCitation(article, fallback[0], 1)],
      confidenceScore: 30,
      matched: 0,
    };
  }

  const ordered = best.sort((a, b) => a.index - b.index);
  const citations = ordered.map((item, i) => articleCitation(article, item.sentence, i + 1));
  const answer = ordered.map((item, i) => `${item.sentence} [${i + 1}]`).join(' ');
  return {
    answer,
    citations,
    confidenceScore: Math.min(95, 45 + ordered.length * 15),
    matched: ordered.length,
  };
}

export function useArticleMemo(article) {
  return useMemo(() => {
    if (!article) return null;
    return {
      depth: buildDepthLayers(article),
      keywords: extractKeywords(article),
      actors: detectActors(article),
    };
  }, [article]);
}
