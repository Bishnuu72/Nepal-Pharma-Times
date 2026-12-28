import { Router } from 'express';
import {
  getJobs,
  createJob,
  updateJob,
  deleteJob,
  applyToJob,
  getJobApplications,
  downloadApplicationResume,
  updateApplicationStatus,
  deleteApplication,
} from '../controllers/jobsController.js';
import { verifyToken, requireAdmin } from '../middleware/auth.js';
import { uploadResume } from '../middleware/upload.js';

const router = Router();

router.get('/', getJobs);
router.get('/applications/list', verifyToken, requireAdmin, getJobApplications);
router.get('/applications/:id/resume', verifyToken, requireAdmin, downloadApplicationResume);
router.patch('/applications/:id', verifyToken, requireAdmin, updateApplicationStatus);
router.delete('/applications/:id', verifyToken, requireAdmin, deleteApplication);

router.post('/', verifyToken, requireAdmin, createJob);
router.put('/:id', verifyToken, requireAdmin, updateJob);
router.delete('/:id', verifyToken, requireAdmin, deleteJob);
router.post('/:id/apply', uploadResume.single('cv'), applyToJob);

export default router;

