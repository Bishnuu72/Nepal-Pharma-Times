import { Router } from 'express';
import {
  adminLogin,
  getAdminProfile,
  updateAdminProfile,
  changeAdminPassword,
  requestAdminPasswordReset,
  resetAdminPassword,
  registerUser,
  getRegisteredUsers,
  deleteRegisteredUser,
} from '../controllers/authController.js';
import { verifyToken, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.post('/admin/login', adminLogin);
router.post('/admin/forgot-password', requestAdminPasswordReset);
router.post('/admin/reset-password', resetAdminPassword);
router.get('/admin/me', verifyToken, requireAdmin, getAdminProfile);
router.put('/admin/profile', verifyToken, requireAdmin, updateAdminProfile);
router.put('/admin/password', verifyToken, requireAdmin, changeAdminPassword);

router.post('/register', registerUser);
router.get('/users', verifyToken, requireAdmin, getRegisteredUsers);
router.delete('/users/:id', verifyToken, requireAdmin, deleteRegisteredUser);

export default router;

