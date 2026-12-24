import { Router } from 'express';
import { listPersonas, createPersona, updatePersona, deletePersona } from '../controllers/personaController.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = Router();

router.get('/', asyncHandler(listPersonas));
router.post('/', asyncHandler(createPersona));
router.put('/:id', asyncHandler(updatePersona));
router.delete('/:id', asyncHandler(deletePersona));

export default router;
