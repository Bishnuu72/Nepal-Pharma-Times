import { Router } from 'express';
import {
  getEmailSettingsConfig,
  updateEmailSettingsConfig,
  sendTestEmail,
} from '../controllers/emailSettingsController.js';
import { verifyToken, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', verifyToken, requireAdmin, getEmailSettingsConfig);
router.put('/', verifyToken, requireAdmin, updateEmailSettingsConfig);
router.post('/test', verifyToken, requireAdmin, sendTestEmail);

export default router;
