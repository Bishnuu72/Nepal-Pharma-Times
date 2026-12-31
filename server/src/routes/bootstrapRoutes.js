import { Router } from 'express';
import {
  healthCheck,
  getBootstrapData,
  getDashboardStats,
  getEngagementAnalytics,
} from '../controllers/bootstrapController.js';
import { verifyToken, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/health', healthCheck);
router.get('/bootstrap', getBootstrapData);
router.get('/admin/stats', verifyToken, requireAdmin, getDashboardStats);
router.get('/admin/analytics', verifyToken, requireAdmin, getEngagementAnalytics);

export default router;

