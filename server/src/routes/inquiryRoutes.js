import { Router } from 'express';
import {
  createInquiry,
  getInquiries,
  updateInquiryStatus,
  deleteInquiry,
} from '../controllers/inquiriesController.js';
import { verifyToken, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.post('/', createInquiry);
router.get('/', verifyToken, requireAdmin, getInquiries);
router.patch('/:id', verifyToken, requireAdmin, updateInquiryStatus);
router.delete('/:id', verifyToken, requireAdmin, deleteInquiry);

export default router;

