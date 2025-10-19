import express from 'express';
import rateLimit from 'express-rate-limit';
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
import { rateLimitHandler } from '../middleware/errorHandler.js';

const router = express.Router();

// Rate limiters for sensitive auth endpoints
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler,
});

const forgotPasswordLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler,
});

// Public routes
router.post('/register', validateRegister, register);
router.post('/login', loginLimiter, validateLogin, login);
router.post('/demo-login', demoLogin);
router.get('/demo-info', getDemoInfo);
router.post('/forgot-password', forgotPasswordLimiter, validateForgotPassword, forgotPassword);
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
