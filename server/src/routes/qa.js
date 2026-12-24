import { Router } from 'express';
import { ask } from '../controllers/qaController.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = Router();
router.post('/', asyncHandler(ask));

export default router;
