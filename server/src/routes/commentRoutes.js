import { Router } from 'express';
import { getComments, updateComment, deleteComment } from '../controllers/commentsController.js';
import { verifyToken, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.use(verifyToken, requireAdmin);
router.get('/', getComments);
router.patch('/:id', updateComment);
router.delete('/:id', deleteComment);

export default router;
