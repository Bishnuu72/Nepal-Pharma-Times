import { Router } from 'express';
import {
  getAllSiteContents,
  getSiteContentByKey,
  upsertSiteContent,
} from '../controllers/siteContentController.js';
import { verifyToken, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', getAllSiteContents);
router.get('/:key', getSiteContentByKey);
router.put('/:key', verifyToken, requireAdmin, upsertSiteContent);

export default router;

