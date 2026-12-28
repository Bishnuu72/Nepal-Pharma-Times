import { Router } from 'express';
import {
  subscribeNewsletter,
  unsubscribeNewsletter,
  getNewsletterAdminOverview,
  getNewsletterContentOptions,
  previewNewsletterCampaign,
  createNewsletterCampaign,
  updateNewsletterCampaign,
  deleteNewsletterCampaign,
  sendNewsletterCampaign,
  deleteNewsletterSubscriber,
} from '../controllers/newsletterController.js';
import { verifyToken, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.post('/subscribe', subscribeNewsletter);
router.post('/unsubscribe', unsubscribeNewsletter);

router.get('/admin/overview', verifyToken, requireAdmin, getNewsletterAdminOverview);
router.get('/admin/content-options', verifyToken, requireAdmin, getNewsletterContentOptions);
router.post('/admin/preview', verifyToken, requireAdmin, previewNewsletterCampaign);
router.post('/admin/campaigns', verifyToken, requireAdmin, createNewsletterCampaign);
router.put('/admin/campaigns/:id', verifyToken, requireAdmin, updateNewsletterCampaign);
router.delete('/admin/campaigns/:id', verifyToken, requireAdmin, deleteNewsletterCampaign);
router.post('/admin/campaigns/:id/send', verifyToken, requireAdmin, sendNewsletterCampaign);
router.delete('/admin/subscribers/:id', verifyToken, requireAdmin, deleteNewsletterSubscriber);

export default router;
