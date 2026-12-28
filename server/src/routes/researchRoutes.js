import { Router } from 'express';
import {
  getResearchPapers,
  createResearchPaper,
  updateResearchPaper,
  deleteResearchPaper,
} from '../controllers/researchController.js';
import { verifyToken, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', getResearchPapers);
router.post('/', verifyToken, requireAdmin, createResearchPaper);
router.put('/:id', verifyToken, requireAdmin, updateResearchPaper);
router.delete('/:id', verifyToken, requireAdmin, deleteResearchPaper);

export default router;

