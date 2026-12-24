import { Router } from 'express';
import { getSources } from '../controllers/governanceController.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = Router();
router.get('/sources', asyncHandler(getSources));

export default router;
