import { Router } from 'express';
import {
  createBlogPitch,
  getBlogPitches,
  updateBlogPitchStatus,
} from '../controllers/blogPitchController.js';
import { handleImageUpload } from '../controllers/uploadController.js';
import { uploadImage } from '../middleware/upload.js';
import { verifyToken, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.post('/', createBlogPitch);
router.post('/upload-image', uploadImage.single('file'), handleImageUpload);
router.get('/', verifyToken, requireAdmin, getBlogPitches);
router.patch('/:id/status', verifyToken, requireAdmin, updateBlogPitchStatus);

export default router;
