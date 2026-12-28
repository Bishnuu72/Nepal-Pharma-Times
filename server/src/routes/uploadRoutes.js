import { Router } from 'express';
import {
  handleImageUpload,
  handleDocumentUpload,
  listMediaFiles,
  deleteMediaFile,
} from '../controllers/uploadController.js';
import { verifyToken, requireAdmin } from '../middleware/auth.js';
import { uploadImage, uploadDocument, uploadPdf } from '../middleware/upload.js';

const router = Router();

router.get('/media', verifyToken, requireAdmin, listMediaFiles);
router.post('/image', verifyToken, requireAdmin, uploadImage.single('file'), handleImageUpload);
router.post('/document', verifyToken, requireAdmin, uploadDocument.single('file'), handleDocumentUpload);
router.post('/pdf', verifyToken, requireAdmin, uploadPdf.single('file'), handleDocumentUpload);
router.delete('/media/:id', verifyToken, requireAdmin, deleteMediaFile);

export default router;

