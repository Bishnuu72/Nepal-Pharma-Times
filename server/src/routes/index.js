import { Router } from 'express';
import bootstrapRoutes from './bootstrapRoutes.js';
import authRoutes from './authRoutes.js';
import postRoutes from './postRoutes.js';
import researchRoutes from './researchRoutes.js';
import jobRoutes from './jobRoutes.js';
import studyRoutes from './studyRoutes.js';
import siteContentRoutes from './siteContentRoutes.js';
import inquiryRoutes from './inquiryRoutes.js';
import uploadRoutes from './uploadRoutes.js';
import blogRoutes from './blogRoutes.js';
import blogPitchRoutes from './blogPitchRoutes.js';
import commentRoutes from './commentRoutes.js';
import newsCommentRoutes from './newsCommentRoutes.js';
import emailSettingsRoutes from './emailSettingsRoutes.js';
import newsletterRoutes from './newsletterRoutes.js';

const router = Router();

router.use('/', bootstrapRoutes);
router.use('/auth', authRoutes);
router.use('/posts', postRoutes);
router.use('/research', researchRoutes);
router.use('/jobs', jobRoutes);
router.use('/study', studyRoutes);
router.use('/site-contents', siteContentRoutes);
router.use('/inquiries', inquiryRoutes);
router.use('/upload', uploadRoutes);
router.use('/blogs', blogRoutes);
router.use('/blog-pitches', blogPitchRoutes);
router.use('/comments', commentRoutes);
router.use('/news-comments', newsCommentRoutes);
router.use('/email-settings', emailSettingsRoutes);
router.use('/newsletter', newsletterRoutes);

export default router;

