import { Router } from 'express';
import { searchGraph } from '../controllers/eventController.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = Router();
router.get('/search', asyncHandler(searchGraph));

export default router;
