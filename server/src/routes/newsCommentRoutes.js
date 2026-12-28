import { Router } from 'express';
import {
  getNewsComments,
  updateNewsComment,
  deleteNewsComment,
} from '../controllers/newsCommentsController.js';
import { verifyToken, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.use(verifyToken, requireAdmin);
router.get('/', getNewsComments);
router.patch('/:id', updateNewsComment);
router.delete('/:id', deleteNewsComment);

export default router;
