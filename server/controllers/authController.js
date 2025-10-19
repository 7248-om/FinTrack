import crypto from 'crypto';
import User from '../models/User.js';
import Wallet from '../models/Wallet.js';
import { generateToken } from '../middleware/auth.js';
import { catchAsync } from '../middleware/errorHandler.js';
import { 
  AuthenticationError, 
  ValidationError, 
  NotFoundError,
  ConflictError 
} from '../middleware/errorHandler.js';
import { seedDemoData, resetDemoData } from '../utils/demoSeeder.js';

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
export const register = catchAsync(async (req, res, next) => {
  const { name, email, password, phone, dateOfBirth, currency = 'USD' } = req.body;

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return next(new ConflictError('User with this email already exists'));
  }

  // Create user
  const user = await User.create({
    name,
    email,
    password,
    phone,
    dateOfBirth,
    currency,
    isEmailVerified: false // In production, send verification email
  });

  // Create wallet for user
  await Wallet.create({
    user: user._id,
    balance: 0,
    currency
  });

  // Generate token
  const token = generateToken(user._id);

  // Set cookie (optional)
  const cookieOptions = {
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax'
  };

  res.cookie('token', token, cookieOptions);

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: {
      user: user.toJSON(),
      token
    }
  });
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  // Get user with password
  const user = await User.findOne({ email }).select('+password +loginAttempts +lockUntil');

  if (!user) {
    return next(new AuthenticationError('Invalid email or password'));
  }

  // Check if account is locked
  if (user.isLocked) {
    return next(new AuthenticationError('Account is temporarily locked due to too many failed attempts'));
  }

  // Check password
  const isValidPassword = await user.comparePassword(password);

  if (!isValidPassword) {
    // Increment login attempts
    await user.incLoginAttempts();
    return next(new AuthenticationError('Invalid email or password'));
  }

  // Check if account is active
  if (!user.isActive) {
    return next(new AuthenticationError('Account is deactivated'));
  }

  // Reset login attempts on successful login
  const updates = { 
    lastLogin: new Date(),
    $unset: { lockUntil: 1 },
    $set: { loginAttempts: 0 }
  };
  
  await User.findByIdAndUpdate(user._id, updates);

  // Generate token
  const token = generateToken(user._id);

  // Set cookie
  const cookieOptions = {
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax'
  };

  res.cookie('token', token, cookieOptions);

  res.json({
    success: true,
    message: 'Login successful',
    data: {
      user: user.toJSON(),
      token
    }
  });
});

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
export const logout = catchAsync(async (req, res, next) => {
  // Clear cookie
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true
  });

  res.json({
    success: true,
    message: 'Logged out successfully'
  });
});

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
export const getMe = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user._id);

  if (!user) {
    return next(new NotFoundError('User not found'));
  }

  res.json({
    success: true,
    data: {
      user
    }
  });
});

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
export const updateProfile = catchAsync(async (req, res, next) => {
  const allowedFields = [
    'name', 'phone', 'dateOfBirth', 'currency', 
    'dateFormat', 'theme', 'notifications'
  ];

  // Filter out fields that are not allowed to be updated
  const updates = {};
  Object.keys(req.body).forEach(key => {
    if (allowedFields.includes(key)) {
      updates[key] = req.body[key];
    }
  });

  const user = await User.findByIdAndUpdate(
    req.user._id,
    updates,
    {
      new: true,
      runValidators: true
    }
  );

  if (!user) {
    return next(new NotFoundError('User not found'));
  }

  res.json({
    success: true,
    message: 'Profile updated successfully',
    data: {
      user
    }
  });
});

// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
export const changePassword = catchAsync(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;

  // Get user with password
  const user = await User.findById(req.user._id).select('+password');

  if (!user) {
    return next(new NotFoundError('User not found'));
  }

  // Check current password
  const isValidPassword = await user.comparePassword(currentPassword);
  if (!isValidPassword) {
    return next(new AuthenticationError('Current password is incorrect'));
  }

  // Update password
  user.password = newPassword;
  await user.save();

  res.json({
    success: true,
    message: 'Password changed successfully'
  });
});

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = catchAsync(async (req, res, next) => {
  const { email } = req.body;

  const user = await User.findOne({ email });

  if (!user) {
    return next(new NotFoundError('No user found with this email address'));
  }

  // Generate reset token
  const resetToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });

  // In production, send email with reset link
  // For now, we'll just return the token (NOT RECOMMENDED FOR PRODUCTION)
  const resetURL = `${req.protocol}://${req.get('host')}/api/auth/reset-password/${resetToken}`;

  try {
    // TODO: Send email with resetURL
    console.log('Password reset URL:', resetURL);
    console.log('Reset token:', resetToken);

    res.json({
      success: true,
      message: 'Password reset instructions sent to email',
      // Remove this in production
      resetToken: process.env.NODE_ENV === 'development' ? resetToken : undefined
    });
  } catch (error) {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save({ validateBeforeSave: false });

    return next(new Error('There was an error sending the email. Please try again later.'));
  }
});

// @desc    Reset password
// @route   PUT /api/auth/reset-password/:token
// @access  Public
export const resetPassword = catchAsync(async (req, res, next) => {
  const { token } = req.params;
  const { password } = req.body;

  // Hash token and find user
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() }
  });

  if (!user) {
    return next(new ValidationError('Token is invalid or has expired'));
  }

  // Set new password
  user.password = password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  // Generate new JWT token
  const jwtToken = generateToken(user._id);

  res.json({
    success: true,
    message: 'Password reset successful',
    data: {
      token: jwtToken
    }
  });
});

// @desc    Verify email
// @route   GET /api/auth/verify-email/:token
// @access  Public
export const verifyEmail = catchAsync(async (req, res, next) => {
  const { token } = req.params;

  const user = await User.findOne({
    emailVerificationToken: token,
    isEmailVerified: false
  });

  if (!user) {
    return next(new ValidationError('Invalid or expired verification token'));
  }

  user.isEmailVerified = true;
  user.emailVerificationToken = undefined;
  await user.save({ validateBeforeSave: false });

  res.json({
    success: true,
    message: 'Email verified successfully'
  });
});

// @desc    Resend email verification
// @route   POST /api/auth/resend-verification
// @access  Private
export const resendVerification = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user._id);

  if (!user) {
    return next(new NotFoundError('User not found'));
  }

  if (user.isEmailVerified) {
    return next(new ValidationError('Email is already verified'));
  }

  // Generate new verification token
  const verificationToken = crypto.randomBytes(32).toString('hex');
  user.emailVerificationToken = verificationToken;
  await user.save({ validateBeforeSave: false });

  // TODO: Send verification email
  const verificationURL = `${req.protocol}://${req.get('host')}/api/auth/verify-email/${verificationToken}`;
  console.log('Email verification URL:', verificationURL);

  res.json({
    success: true,
    message: 'Verification email sent successfully',
    // Remove this in production
    verificationToken: process.env.NODE_ENV === 'development' ? verificationToken : undefined
  });
});

// @desc    Delete account
// @route   DELETE /api/auth/account
// @access  Private
export const deleteAccount = catchAsync(async (req, res, next) => {
  const { password } = req.body;

  // Get user with password
  const user = await User.findById(req.user._id).select('+password');

  if (!user) {
    return next(new NotFoundError('User not found'));
  }

  // Verify password
  const isValidPassword = await user.comparePassword(password);
  if (!isValidPassword) {
    return next(new AuthenticationError('Password is incorrect'));
  }

  // Soft delete - deactivate account
  user.isActive = false;
  await user.save();

  // Clear cookie
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true
  });

  res.json({
    success: true,
    message: 'Account deactivated successfully'
  });
});

// @desc    Demo login - create demo user with pre-populated data
// @route   POST /api/auth/demo-login
// @access  Public
export const demoLogin = catchAsync(async (req, res, next) => {
  try {
    console.log('🎭 Starting demo login process...');
    
    // Check if there are any existing demo users that can be reused
    const existingDemoUser = await User.findOne({
      isDemo: true,
      demoExpiresAt: { $gt: new Date() }
    }).sort({ createdAt: -1 });
    
    let user;
    let seedResult;
    
    if (existingDemoUser && Math.random() > 0.5) {
      // 50% chance to reuse existing demo user (for performance)
      user = existingDemoUser;
      console.log('♻️ Reusing existing demo user:', user.email);
    } else {
      // Create new demo user
      user = await User.createDemoUser();
      console.log('✨ Created new demo user:', user.email);
      
      // Seed demo data
      seedResult = await seedDemoData(user._id);
      console.log('📊 Demo data seeded successfully');
    }
    
    // Generate token
    const token = generateToken(user._id);
    
    // Set cookie with shorter expiration for demo
    const cookieOptions = {
      expires: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax'
    };
    
    res.cookie('demo_token', token, cookieOptions);
    
    res.json({
      success: true,
      message: 'Demo login successful! Explore FinTrack with realistic data.',
      data: {
        user: user.toJSON(),
        token,
        demo: {
          active: true,
          expiresAt: user.demoExpiresAt,
          sessionId: user.demoSessionId,
          message: 'You are in demo mode with pre-loaded financial data',
          dataSeeded: seedResult ? {
            categories: seedResult.categories,
            transactions: seedResult.transactions,
            budgets: seedResult.budgets,
            insights: seedResult.insights,
            startingBalance: seedResult.finalBalance
          } : null
        }
      }
    });
    
  } catch (error) {
    console.error('❌ Demo login error:', error);
    return next(new Error('Failed to create demo session. Please try again.'));
  }
});

// @desc    Reset demo data for current demo user
// @route   POST /api/auth/demo-reset
// @access  Private (Demo users only)
export const resetDemo = catchAsync(async (req, res, next) => {
  // Check if user is a demo user
  if (!req.user.isDemo) {
    return next(new ValidationError('This endpoint is only available for demo users'));
  }
  
  try {
    console.log('🔄 Resetting demo data for user:', req.user._id);
    
    // Reset demo data
    const seedResult = await resetDemoData(req.user._id);
    
    // Extend demo session
    await User.findByIdAndUpdate(req.user._id, {
      demoExpiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000) // Extend by 2 hours
    });
    
    res.json({
      success: true,
      message: 'Demo data reset successfully! Fresh financial data has been loaded.',
      data: {
        demo: {
          active: true,
          reset: true,
          dataSeeded: {
            categories: seedResult.categories,
            transactions: seedResult.transactions,
            budgets: seedResult.budgets,
            insights: seedResult.insights,
            newBalance: seedResult.finalBalance
          }
        }
      }
    });
    
  } catch (error) {
    console.error('❌ Demo reset error:', error);
    return next(new Error('Failed to reset demo data. Please try again.'));
  }
});

// @desc    Get demo info and limitations
// @route   GET /api/auth/demo-info
// @access  Public
export const getDemoInfo = catchAsync(async (req, res, next) => {
  const demoInfo = {
    description: 'Experience FinTrack with realistic financial data',
    features: [
      '💰 Pre-loaded transactions from the last 3 months',
      '📊 Sample budgets with realistic spending patterns',
      '🏷️ Multiple income and expense categories',
      '🤖 AI-powered financial insights and recommendations',
      '📈 Interactive charts and spending analytics',
      '⚡ Real-time budget tracking and alerts'
    ],
    limitations: [
      '⏱️ Demo session expires in 2 hours',
      '📧 Email notifications are disabled',
      '🔒 Some account settings are restricted',
      '📤 Data export is limited',
      '🔐 Password changes not allowed',
      '👤 Account deletion not available'
    ],
    sampleData: {
      startingBalance: '$3,000 - $9,000',
      transactionCount: '50+ realistic transactions',
      categories: '15 pre-defined categories',
      budgets: '4 sample budgets with different scenarios',
      timeframe: 'Last 3 months of financial activity'
    },
    tips: [
      'Try adding new transactions to see real-time updates',
      'Explore the budget section to see over-budget alerts',
      'Check out AI insights for spending recommendations',
      'View reports and analytics for spending patterns',
      'Create a real account to keep your data permanently'
    ]
  };
  
  res.json({
    success: true,
    data: demoInfo
  });
});
