import { getNews, getArticle } from '../services/newsService.js';

export async function getNewsController(req, res, next) {
  try {
    const result = await getNews({
      language: req.query.language,
      country: req.query.country,
      category: req.query.category,
      keywords: req.query.q || req.query.keywords,
      page: Number(req.query.page) || 1,
      pageSize: Number(req.query.pageSize) || 20,
      imagesOnly: req.query.imagesOnly === 'true',
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getNewsArticleController(req, res, next) {
  try {
    const result = await getArticle(req.query.url);
    res.json(result);
  } catch (error) {
    next(error);
  }
}
