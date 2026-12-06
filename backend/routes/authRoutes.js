import express from 'express';
import {
  register,
  login,
  logout,
  getMe,
  updatePreferences,
  forgotPassword,
  resetPassword
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);
router.put('/reset-password/:token', resetPassword);

router.get('/me', protect, getMe);
router.patch('/preferences', protect, updatePreferences);

export default router;
