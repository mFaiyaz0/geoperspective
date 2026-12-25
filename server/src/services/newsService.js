import { URL } from 'node:url';

const BASE_URL = 'https://api.currentsapi.services/v1/';
const LATEST_NEWS_PATH = 'latest-news';
const SEARCH_PATH = 'search';
const CACHE_TTL_MS = 30 * 60 * 1000;
const TRANSLATION_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const newsCache = new Map();
const translationCache = new Map();

const DEFAULT_LANGUAGES = (process.env.NEWS_LANGUAGES || 'en').split(',')
  .map((value) => value.trim().toLowerCase())
  .filter(Boolean);

function cacheKey(params) {
  return JSON.stringify(params);
}

function getApiKey() {
  const key = process.env.CURRENTS_API_KEY;
  if (!key) {
    const error = new Error('CURRENTS_API_KEY is not configured on the server.');
    error.status = 503;
    throw error;
  }
  return key;
}

function sourceFromUrl(url) {
  try {
    return (new URL(url).hostname.replace(/^www\./, ''));
  } catch {
    return 'Unknown source';
  }
}

function deeplHost(apiKey) {
  return apiKey.endsWith(':fx') ? 'api-free.deepl.com' : 'api.deepl.com';
}

async function translateWithDeepL(texts, apiKey) {
  const host = deeplHost(apiKey);
  const translated = [];
  const chunkSize = 50;
  for (let i = 0; i < texts.length; i += chunkSize) {
    const chunk = texts.slice(i, i + chunkSize);
    const response = await fetch(`https://${host}/v2/translate`, {
      method: 'POST',
      headers: {
        Authorization: `DeepL-Auth-Key ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text: chunk, target_lang: 'EN' }),
    });
    if (!response.ok) {
      const body = await response.text().catch(() => '');
      throw new Error(`DeepL returned ${response.status}${body ? `: ${body.slice(0, 160)}` : ''}`);
    }
    const json = await response.json();
    translated.push(...(json.translations || []).map((item) => item.text));
  }
  return translated;
}

async function translateWithMyMemory(text, sourceLanguage) {
  const key = `${sourceLanguage}:${text}`;
  const cached = translationCache.get(key);
  if (cached && Date.now() - cached.at < TRANSLATION_CACHE_TTL_MS) {
    return cached.value;
  }

  const email = process.env.MYMEMORY_EMAIL;
  const url = new URL('https://api.mymemory.translated.net/get');
  url.searchParams.set('q', text.slice(0, 480));
  url.searchParams.set('langpair', `${sourceLanguage}|en`);
  if (email) url.searchParams.set('de', email);

  try {
    const response = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const json = await response.json();
    const translated = json?.responseData?.translatedText?.trim();
    const warning = /MYMEMORY WARNING/i.test(translated || '');
    const value = !translated || warning || translated === text
      ? { text, translated: false }
      : { text: translated, translated: true };
    translationCache.set(key, { at: Date.now(), value });
    return value;
  } catch {
    const value = { text, translated: false };
    translationCache.set(key, { at: Date.now(), value });
    return value;
  }
}

async function translateArticles(articles) {
  const deeplKey = process.env.DEEPL_API_KEY;
  const targets = [];
  articles.forEach((article, index) => {
    if (article.language && article.language !== 'en') {
      if (article.title) targets.push({ index, field: 'title', text: article.title, language: article.language });
      if (article.description) targets.push({ index, field: 'description', text: article.description, language: article.language });
    }
  });

  if (!targets.length) {
    return articles.map((article) => ({
      ...article,
      originalTitle: article.title,
      originalDescription: article.description,
      translated: false,
    }));
  }

  const result = articles.map((article) => ({
    ...article,
    originalTitle: article.title,
    originalDescription: article.description,
    translated: false,
  }));

  if (deeplKey) {
    try {
      const translatedTexts = await translateWithDeepL(targets.map((item) => item.text), deeplKey);
      targets.forEach((item, position) => {
        const translated = translatedTexts[position];
        if (translated && translated.trim()) {
          result[item.index][item.field] = translated.trim();
          result[item.index].translated = true;
        }
      });
      return result;
    } catch (error) {
      console.error('[GeoPerspective API] DeepL translation failed, falling back to MyMemory:', error.message);
    }
  }

  await Promise.all(targets.map(async (item) => {
    const translated = await translateWithMyMemory(item.text, item.language);
    if (translated.translated) {
      result[item.index][item.field] = translated.text;
      result[item.index].translated = true;
    }
  }));

  return result;
}

async function fetchCurrents(language, { country, category, imagesOnly } = {}) {
  const apiKey = getApiKey();
  const url = new URL(`${BASE_URL}/latest-news`);
  if (language && language !== 'all') url.searchParams.set('language', language);
  if (country) url.searchParams.set('country', country);
  if (category) url.searchParams.set('category', category);
  if (imagesOnly) url.searchParams.set('has_image', 'true');
  url.searchParams.set('page_size', '20');

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'User-Agent': 'GeoPerspective/1.0',
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    const body = await response.text().catch(() => '');
    const error = new Error(`Currents News API returned ${response.status}${body ? `: ${body.slice(0, 180)}` : ''}`);
    error.status = response.status >= 500 ? 502 : response.status;
    throw error;
  }

  const json = await response.json();
  if (json.status && json.status !== 'ok') {
    const error = new Error(json.message || 'Currents News API returned an unexpected status.');
    error.status = 502;
    throw error;
  }

  return (json.news || []).map((article) => ({
    id: article.id,
    title: article.title,
    description: article.description,
    url: article.url,
    image: article.image || null,
    author: article.author || null,
    source: sourceFromUrl(article.url),
    language: article.language || 'unknown',
    categories: Array.isArray(article.category) ? article.category : [],
    publishedAt: article.published,
  }));
}

const LANGUAGE_CODE_BY_NAME = {
  English: 'en', Spanish: 'es', French: 'fr', German: 'de', Italian: 'it',
  Portuguese: 'pt', Russian: 'ru', Chinese: 'zh', Japanese: 'ja', Arabic: 'ar',
  Hindi: 'hi', Turkish: 'tr',
};
const REGION_COUNTRY_CODE = {
  India: 'IN', China: 'CN', US: 'US', Russia: 'RU', EU: '', Global: '',
};

function personaScore(article, persona) {
  const dv = persona?.dataVector || {};
  const text = [article.title, article.description, (article.categories || []).join(' '), article.source]
    .join(' ').toLowerCase();
  let score = 0;
  const topics = [...(dv.topics || []), ...(dv.interests || [])];
  for (const topic of topics) {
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
  if (dv.preferredLanguages?.length && dv.preferredLanguages.some((lang) => String(article.language || '').toLowerCase().startsWith(String(LANGUAGE_CODE_BY_NAME[lang] || lang).toLowerCase().slice(0, 2)))) {
    score += 2;
  }
  const published = new Date(article.publishedAt);
  if (!Number.isNaN(published.getTime())) {
    const ageHours = (Date.now() - published.getTime()) / 3600000;
    score += Math.max(0, 5 - ageHours / 24);
  }
  return score;
}

export async function getNews({ language, country, category, keywords, page = 1, pageSize = 20, imagesOnly = false, persona = null } = {}) {
  let resolvedLanguage = language;
  let resolvedCountry = country;
  let resolvedCategory = category;
  if (persona?.dataVector) {
    const dv = persona.dataVector;
    if (!resolvedLanguage && Array.isArray(dv.preferredLanguages) && dv.preferredLanguages.length) {
      resolvedLanguage = LANGUAGE_CODE_BY_NAME[dv.preferredLanguages[0]] || '';
    }
    if (!resolvedCountry && Array.isArray(dv.regions) && dv.regions.length === 1) {
      resolvedCountry = REGION_COUNTRY_CODE[dv.regions[0]] || '';
    }
    if (!resolvedCategory && Array.isArray(dv.newsCategories) && dv.newsCategories.length) {
      resolvedCategory = dv.newsCategories[0];
    }
  }
  if (!resolvedCategory) {
    resolvedCategory = 'politics';
  }
  const selectedLanguage = !resolvedLanguage || resolvedLanguage === 'all' ? 'all' : resolvedLanguage;
  const params = { language: selectedLanguage, country: resolvedCountry, category: resolvedCategory, keywords, page, pageSize, imagesOnly, personaId: persona?._id || persona?.id || null };
  const key = cacheKey(params);
  const cached = newsCache.get(key);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) {
    return cached.value;
  }

  const apiKey = getApiKey();
  let rawArticles = [];

  if (keywords) {
    const url = new URL(`${BASE_URL}/search`);
    url.searchParams.set('keywords', keywords);
    if (selectedLanguage !== 'all') url.searchParams.set('language', selectedLanguage);
    if (resolvedCountry) url.searchParams.set('country', resolvedCountry);
    if (resolvedCategory) url.searchParams.set('category', resolvedCategory);
    if (imagesOnly) url.searchParams.set('has_image', 'true');
    url.searchParams.set('page_number', String(page));
    url.searchParams.set('page_size', String(Math.min(20, Math.max(1, pageSize))));

    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'User-Agent': 'GeoPerspective/1.0',
        Accept: 'application/json',
      },
    });
    if (!response.ok) {
      const body = await response.text().catch(() => '');
      const error = new Error(`Currents News API returned ${response.status}${body ? `: ${body.slice(0, 180)}` : ''}`);
      error.status = response.status >= 500 ? 502 : response.status;
      throw error;
    }
    const json = await response.json();
    if (json.status && json.status !== 'ok') {
      const error = new Error(json.message || 'Currents News API returned an unexpected status.');
      error.status = 502;
      throw error;
    }
    rawArticles = (json.news || []).map((article) => ({
      id: article.id,
      title: article.title,
      description: article.description,
      url: article.url,
      image: article.image || null,
      author: article.author || null,
      source: sourceFromUrl(article.url),
      language: article.language || 'unknown',
      categories: Array.isArray(article.category) ? article.category : [],
      publishedAt: article.published,
    }));
  } else if (selectedLanguage === 'all') {
    const languageSet = DEFAULT_LANGUAGES.length ? DEFAULT_LANGUAGES : ['en'];
    const batches = await Promise.allSettled(languageSet.map((lang) => fetchCurrents(lang, { country: resolvedCountry, category: resolvedCategory, imagesOnly })));
    const seen = new Set();
    for (const batch of batches) {
      if (batch.status !== 'fulfilled') continue;
      for (const article of batch.value) {
        const identity = article.id || article.url;
        if (seen.has(identity)) continue;
        seen.add(identity);
        rawArticles.push(article);
      }
    }
    rawArticles.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
  } else {
    rawArticles = await fetchCurrents(selectedLanguage, { country: resolvedCountry, category: resolvedCategory, imagesOnly });
  }

  if (country) {
    // Currents country filtering is server-side only for latest-news; keep client-side safety net minimal.
  }
  if (resolvedCategory) {
    rawArticles = rawArticles.filter((article) => article.categories.includes(resolvedCategory));
  }
  if (persona) {
    rawArticles = [...rawArticles].sort((a, b) => personaScore(b, persona) - personaScore(a, persona) || new Date(b.publishedAt) - new Date(a.publishedAt));
  }
  if (imagesOnly) {
    rawArticles = rawArticles.filter((article) => article.image);
  }

  const pageSizeNumber = Math.min(20, Math.max(1, pageSize));
  const pagedArticles = rawArticles.slice((page - 1) * pageSizeNumber, page * pageSizeNumber);
  const translatedArticles = await translateArticles(pagedArticles);

  const result = {
    articles: translatedArticles,
    page,
    pageSize: pageSizeNumber,
    count: translatedArticles.length,
    totalArticles: rawArticles.length,
    fetchedAt: new Date().toISOString(),
    provider: 'Currents News API',
    languages: selectedLanguage === 'all' ? DEFAULT_LANGUAGES : [selectedLanguage],
    translation: process.env.DEEPL_API_KEY
      ? 'English via DeepL API Free (optional key configured)'
      : 'English via MyMemory free tier (set DEEPL_API_KEY for higher quality/volume)',
  };

  newsCache.set(key, { at: Date.now(), value: result });
  return result;
}

export async function getArticle(rawUrl) {
  let url;
  try { url = new URL(rawUrl); } catch { throw Object.assign(new Error('Invalid article URL.'), { status: 400 }); }
  if (!/^https?:$/.test(url.protocol)) throw Object.assign(new Error('Only http(s) URLs are allowed.'), { status: 400 });

  const key = cacheKey({ article: rawUrl });
  const cached = newsCache.get(key);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) return cached.value;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  let html = '';
  try {
    const response = await fetch(url.toString(), {
      headers: { 'User-Agent': 'GeoPerspective/1.0', Accept: 'text/html,application/xhtml+xml' },
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Source returned ${response.status}`);
    html = await response.text();
  } catch (error) {
    throw Object.assign(new Error(`Could not fetch article: ${error.message}`), { status: 502 });
  } finally {
    clearTimeout(timer);
  }

  const meta = (name) => {
    const a = html.match(new RegExp(`<meta[^>]+(?:name|property)=["']${name}["'][^>]*content=["']([^"']*)["']`, 'i'));
    if (a) return a[1];
    const b = html.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:name|property)=["']${name}["']`, 'i'));
    return b ? b[1] : null;
  };

  const title = meta('og:title') || (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim() || url.hostname);
  const description = meta('description') || meta('og:description') || '';
  const image = meta('og:image') || null;
  const publishedAt = meta('article:published_time') || meta('datePublished') || null;

  // Prefer paragraph text so menus, sidebars and scripts do not dominate the article body.
  const stripHtml = (fragment) => fragment
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
  const paragraphMatches = [...html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)]
    .map((match) => stripHtml(match[1]))
    .filter((paragraph) => paragraph.length > 40);
  let text = paragraphMatches.join(' ');
  if (text.length < 400) {
    text = stripHtml(
      html
        .replace(/<nav[\s\S]*?<\/nav>/gi, ' ')
        .replace(/<header[\s\S]*?<\/header>/gi, ' ')
        .replace(/<footer[\s\S]*?<\/footer>/gi, ' ')
        .replace(/<aside[\s\S]*?<\/aside>/gi, ' ')
    );
  }
  if (text.length > 12000) text = text.slice(0, 12000) + '…';

  const result = {
    url: url.toString(),
    title,
    description,
    image,
    publishedAt,
    source: url.hostname.replace(/^www\./, ''),
    content: text,
    fetchedAt: new Date().toISOString(),
  };

  newsCache.set(key, { at: Date.now(), value: result });
  return result;
}
