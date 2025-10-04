import express from 'express';
import {
  register,
  login,
  logout,
  getMe,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerification,
  deleteAccount,
  demoLogin,
  resetDemo,
  getDemoInfo
} from '../controllers/authController.js';
import {
  validateRegister,
  validateLogin,
  validateForgotPassword,
  validateResetPassword,
  validateProfileUpdate,
  validatePasswordChange
} from '../middleware/validation.js';
import { protect } from '../middleware/auth.js';
import { 
  restrictDemoActions, 
  addDemoWarning, 
  checkDemoExpiration,
  validateDemoUser 
} from '../middleware/demo.js';

const router = express.Router();

// Public routes
router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);
router.post('/demo-login', demoLogin);
router.get('/demo-info', getDemoInfo);
router.post('/forgot-password', validateForgotPassword, forgotPassword);
router.put('/reset-password/:token', validateResetPassword, resetPassword);
router.get('/verify-email/:token', verifyEmail);

// Protected routes
router.use(protect); // Apply to all routes below
router.use(validateDemoUser); // Validate demo users
router.use(checkDemoExpiration); // Check demo expiration
router.use(addDemoWarning); // Add demo warnings to responses

router.post('/logout', logout);
router.post('/demo-reset', resetDemo);
router.get('/me', getMe);
router.put('/profile', validateProfileUpdate, updateProfile);
router.put('/change-password', restrictDemoActions(['put']), validatePasswordChange, changePassword);
router.post('/resend-verification', restrictDemoActions(['post']), resendVerification);
router.delete('/account', restrictDemoActions(['delete']), deleteAccount);

export default router;
