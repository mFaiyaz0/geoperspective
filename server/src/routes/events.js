import { Router } from 'express';
import { listEvents, getEvent, listPerspectives, listPartyPositions, getGraph } from '../controllers/eventController.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = Router();

router.get('/', asyncHandler(listEvents));
router.get('/:id', asyncHandler(getEvent));
router.get('/:id/perspectives', asyncHandler(listPerspectives));
router.get('/:id/parties', asyncHandler(listPartyPositions));
router.get('/:id/graph', asyncHandler(getGraph));

export default router;
