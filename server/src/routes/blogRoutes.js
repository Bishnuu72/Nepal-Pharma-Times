import { Router } from 'express';
import {
  getBlogs,
  getBlogBySlug,
  createBlog,
  updateBlog,
  deleteBlog,
  toggleBlogLike,
  addBlogComment,
} from '../controllers/blogsController.js';
import { verifyToken, requireAdmin } from '../middleware/auth.js';

const router = Router();

function requireAdminForAll(req, res, next) {
  if (req.query.all === 'true') {
    verifyToken(req, res, () => requireAdmin(req, res, next));
    return;
  }
  next();
}

router.get('/', requireAdminForAll, getBlogs);
router.post('/:slug/like', toggleBlogLike);
router.post('/:slug/comments', addBlogComment);
router.get('/:slug', getBlogBySlug);
router.post('/', verifyToken, requireAdmin, createBlog);
router.put('/:id', verifyToken, requireAdmin, updateBlog);
router.delete('/:id', verifyToken, requireAdmin, deleteBlog);

export default router;
