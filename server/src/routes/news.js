import { Router } from 'express';
import { getNewsController, getNewsArticleController } from '../controllers/newsController.js';

const router = Router();
router.get('/article', getNewsArticleController);
router.get('/', getNewsController);

export default router;
