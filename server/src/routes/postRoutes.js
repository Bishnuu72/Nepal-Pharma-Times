import { Router } from 'express';
import {
  getNewsNotices,
  getNewsNoticeById,
  toggleNewsLike,
  addNewsComment,
  createNewsNotice,
  updateNewsNotice,
  deleteNewsNotice,
  getHeroPostsHandler,
  updateHeroPostsHandler,
  getTickerNotices,
  createTickerNotice,
  updateTickerNotice,
  deleteTickerNotice,
  getUpdateCards,
  createUpdateCard,
  updateUpdateCard,
  deleteUpdateCard,
} from '../controllers/postsController.js';
import { verifyToken, requireAdmin } from '../middleware/auth.js';

const router = Router();

// News & Notices
router.get('/news', getNewsNotices);
router.get('/news/:id', getNewsNoticeById);
router.post('/news/:id/like', toggleNewsLike);
router.post('/news/:id/comments', addNewsComment);
router.post('/news', verifyToken, requireAdmin, createNewsNotice);
router.put('/news/:id', verifyToken, requireAdmin, updateNewsNotice);
router.delete('/news/:id', verifyToken, requireAdmin, deleteNewsNotice);

// Hero Featured Posts (selected from existing News & Notices and Blogs)
router.get('/hero', getHeroPostsHandler);
router.put('/hero', verifyToken, requireAdmin, updateHeroPostsHandler);

// Ticker Notices
router.get('/ticker', getTickerNotices);
router.post('/ticker', verifyToken, requireAdmin, createTickerNotice);
router.put('/ticker/:id', verifyToken, requireAdmin, updateTickerNotice);
router.delete('/ticker/:id', verifyToken, requireAdmin, deleteTickerNotice);

// Update & Spotlight Cards
router.get('/updates', getUpdateCards);
router.post('/updates', verifyToken, requireAdmin, createUpdateCard);
router.put('/updates/:id', verifyToken, requireAdmin, updateUpdateCard);
router.delete('/updates/:id', verifyToken, requireAdmin, deleteUpdateCard);

export default router;

