import { Router } from 'express';
import { listScenariosForEvent, simulate } from '../controllers/scenarioController.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = Router();

router.post('/simulate', asyncHandler(simulate));
router.get('/:eventId', asyncHandler(listScenariosForEvent));

export default router;
