// server/models/User.js
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters']
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email']
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false // Don't include password in queries by default
    },
    role: { 
      type: String, 
      enum: ["user", "admin", "auditor"], 
      default: "user" 
    },
    
    // Profile Information
    avatar: {
      type: String,
      default: null
    },
    phone: {
      type: String,
      trim: true
    },
    dateOfBirth: {
      type: Date
    },
    
    // App Preferences
    currency: {
      type: String,
      default: 'INR',
      enum: ['USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD', 'JPY', 'CNY']
    },
    dateFormat: {
      type: String,
      default: 'MM/DD/YYYY',
      enum: ['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD']
    },
    theme: {
      type: String,
      default: 'light',
      enum: ['light', 'dark']
    },
    
    // Security Features
    kycVerified: { type: Boolean, default: false },
    twoFAEnabled: { type: Boolean, default: false },
    twoFASecret: { type: String }, // if using OTP/Google Authenticator
    
    // Email & Password Reset
    isEmailVerified: {
      type: Boolean,
      default: false
    },
    emailVerificationToken: String,
    passwordResetToken: String,
    passwordResetExpires: Date,
    
    // Activity Tracking
    lastLogin: {
      type: Date,
      default: null
    },
    loginAttempts: {
      type: Number,
      default: 0
    },
    lockUntil: Date,
    
    // Notifications Preferences
    notifications: {
      email: {
        type: Boolean,
        default: true
      },
      budget: {
        type: Boolean,
        default: true
      },
      weekly: {
        type: Boolean,
        default: false
      },
      monthly: {
        type: Boolean,
        default: true
      },
      aiInsights: {
        type: Boolean,
        default: true
      }
    },
    
    isActive: {
      type: Boolean,
      default: true
    },
    
    // Demo Mode Fields
    isDemo: {
      type: Boolean,
      default: false
    },
    demoExpiresAt: {
      type: Date,
      default: null
    },
    demoSessionId: {
      type: String,
      default: null
    }
  },
  { 
    timestamps: true 
  }
);

// Indexes for better query performance
userSchema.index({ email: 1 });
userSchema.index({ createdAt: -1 });
userSchema.index({ role: 1 });

// TTL backstop for demo users: delete doc ~24h after expiry (cron handles cleanup earlier)
userSchema.index(
  { demoExpiresAt: 1 },
  { expireAfterSeconds: 60 * 60 * 24, partialFilterExpression: { isDemo: true, demoExpiresAt: { $type: 'date' } } }
);

// Virtual for account lock status
userSchema.virtual('isLocked').get(function() {
  return !!(this.lockUntil && this.lockUntil > Date.now());
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('password')) return next();

  try {
    // Hash password with cost of 12
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Instance method to check password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Instance method to handle failed login attempts
userSchema.methods.incLoginAttempts = function() {
  // If we have a previous lock that has expired, restart at 1
  if (this.lockUntil && this.lockUntil < Date.now()) {
    return this.updateOne({
      $unset: { lockUntil: 1 },
      $set: { loginAttempts: 1 }
    });
  }
  const updates = { $inc: { loginAttempts: 1 } };
  // Lock account after 5 failed attempts for 2 hours
  if (this.loginAttempts + 1 >= 5 && !this.isLocked) {
    updates.$set = { lockUntil: Date.now() + 2 * 60 * 60 * 1000 };
  }
  return this.updateOne(updates);
};

// Instance method to generate password reset token
userSchema.methods.createPasswordResetToken = function() {
  const resetToken = require('crypto').randomBytes(32).toString('hex');
  
  this.passwordResetToken = require('crypto')
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');
    
  // Token expires in 10 minutes
  this.passwordResetExpires = Date.now() + 10 * 60 * 1000;
  
  return resetToken;
};

// Static method to create demo user
userSchema.statics.createDemoUser = async function() {
  const crypto = require('crypto');
  const sessionId = crypto.randomBytes(16).toString('hex');
  const demoEmail = `demo_${sessionId}@fintrack.demo`;
  
  const demoUser = new this({
    name: 'Demo User',
    email: demoEmail,
    password: 'demo123456', // Will be hashed by pre-save hook
    role: 'user',
    currency: 'USD',
    isDemo: true,
    demoSessionId: sessionId,
    demoExpiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours
    isEmailVerified: true,
    isActive: true
  });
  
  await demoUser.save();
  return demoUser;
};

// Static method to cleanup expired demo users
userSchema.statics.cleanupExpiredDemoUsers = async function() {
  const now = new Date();
  
  // Find expired demo users
  const expiredDemoUsers = await this.find({
    isDemo: true,
    demoExpiresAt: { $lt: now }
  });
  
  // Clean up related data for each expired demo user
  for (const user of expiredDemoUsers) {
    await this.cleanupDemoUserData(user._id);
  }
  
  // Delete expired demo users
  const result = await this.deleteMany({
    isDemo: true,
    demoExpiresAt: { $lt: now }
  });
  
  return result.deletedCount;
};

// Static method to cleanup all demo user data
userSchema.statics.cleanupDemoUserData = async function(userId) {
  const mongoose = require('mongoose');
  
  try {
    // Get all models
    const Transaction = mongoose.model('Transaction');
    const Budget = mongoose.model('Budget');
    const Category = mongoose.model('Category');
    const Wallet = mongoose.model('Wallet');
    const AIInsight = mongoose.model('AIInsight');
    const AuditLog = mongoose.model('AuditLog');
    
    // Delete all related data
    await Promise.all([
      Transaction.deleteMany({ user: userId }),
      Budget.deleteMany({ user: userId }),
      Category.deleteMany({ user: userId }),
      Wallet.deleteMany({ user: userId }),
      AIInsight.deleteMany({ user: userId }),
      AuditLog.deleteMany({ actor: userId })
    ]);
    
    console.log(`Cleaned up demo user data for user: ${userId}`);
  } catch (error) {
    console.error(`Error cleaning up demo user data: ${error.message}`);
  }
};

// Transform JSON output
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  delete user.passwordResetToken;
  delete user.passwordResetExpires;
  delete user.emailVerificationToken;
  delete user.twoFASecret;
  delete user.loginAttempts;
  delete user.lockUntil;
  return user;
};

export default mongoose.model("User", userSchema);
