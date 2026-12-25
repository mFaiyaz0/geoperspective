import mongoose from 'mongoose';
import { getNews, getArticle } from '../services/newsService.js';
import UserPersona from '../models/UserPersona.js';

export async function getNewsController(req, res, next) {
  try {
    let persona = null;
    if (req.query.personaId && mongoose.isValidObjectId(req.query.personaId)) {
      persona = await UserPersona.findById(req.query.personaId).lean();
    }
    const result = await getNews({
      language: req.query.language,
      country: req.query.country,
      category: req.query.category,
      keywords: req.query.q || req.query.keywords,
      page: Number(req.query.page) || 1,
      pageSize: Number(req.query.pageSize) || 20,
      imagesOnly: req.query.imagesOnly === 'true',
      persona,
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
