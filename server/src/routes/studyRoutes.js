import { Router } from 'express';
import {
  getStudyMaterials,
  upsertStudyMaterial,
  getColleges,
  createCollege,
  updateCollege,
  deleteCollege,
} from '../controllers/studyController.js';
import { verifyToken, requireAdmin } from '../middleware/auth.js';
import { uploadPdf } from '../middleware/upload.js';
import { handleDocumentUpload } from '../controllers/uploadController.js';

const router = Router();

router.get('/materials', getStudyMaterials);
router.post('/upload-pdf', verifyToken, requireAdmin, uploadPdf.single('file'), handleDocumentUpload);
router.put('/materials/:slug', verifyToken, requireAdmin, upsertStudyMaterial);

router.get('/colleges', getColleges);
router.post('/colleges', verifyToken, requireAdmin, createCollege);
router.put('/colleges/:id', verifyToken, requireAdmin, updateCollege);
router.delete('/colleges/:id', verifyToken, requireAdmin, deleteCollege);

export default router;

