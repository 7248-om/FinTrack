// server/models/Budget.js
import mongoose from 'mongoose';

const budgetSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Budget name is required'],
    trim: true,
    maxlength: [100, 'Budget name cannot exceed 100 characters']
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot exceed 500 characters'],
    trim: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Category is required']
  },
  amount: {
    type: Number,
    required: [true, 'Budget amount is required'],
    min: [0, 'Budget amount must be positive']
  },
  spent: {
    type: Number,
    default: 0,
    min: [0, 'Spent amount cannot be negative']
  },
  period: {
    type: String,
    enum: ['weekly', 'monthly', 'quarterly', 'yearly'],
    default: 'monthly',
    required: true
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required']
  },
  endDate: {
    type: Date,
    required: [true, 'End date is required']
  },
  
  // Alert Configuration
  alerts: {
    enabled: {
      type: Boolean,
      default: true
    },
    thresholds: {
      warning: {
        type: Number,
        default: 80, // 80% of budget
        min: 0,
        max: 100
      },
      critical: {
        type: Number,
        default: 95, // 95% of budget
        min: 0,
        max: 100
      }
    },
    lastWarningAlert: {
      type: Date
    },
    lastCriticalAlert: {
      type: Date
    }
  },
  
  // Rollover Configuration
  rollover: {
    enabled: {
      type: Boolean,
      default: false
    },
    carryForward: {
      type: Number,
      default: 0
    }
  },
  
  isActive: {
    type: Boolean,
    default: true
  },
  
  // Auto-renewal for recurring budgets
  autoRenew: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes for better performance
budgetSchema.index({ user: 1, category: 1 });
budgetSchema.index({ user: 1, startDate: 1, endDate: 1 });
budgetSchema.index({ user: 1, endDate: 1 });
budgetSchema.index({ endDate: 1 });
budgetSchema.index({ isActive: 1 });

// Virtual for remaining budget
budgetSchema.virtual('remaining').get(function() {
  return Math.max(0, this.amount - this.spent);
});

// Virtual for percentage used
budgetSchema.virtual('percentageUsed').get(function() {
  return this.amount > 0 ? (this.spent / this.amount) * 100 : 0;
});

// Virtual for status
budgetSchema.virtual('status').get(function() {
  const percentage = this.percentageUsed;
  if (percentage >= 100) return 'exceeded';
  if (percentage >= this.alerts.thresholds.critical) return 'critical';
  if (percentage >= this.alerts.thresholds.warning) return 'warning';
  return 'on_track';
});

// Virtual for days remaining
budgetSchema.virtual('daysRemaining').get(function() {
  const now = new Date();
  const timeDiff = this.endDate - now;
  return Math.max(0, Math.ceil(timeDiff / (1000 * 60 * 60 * 24)));
});

// Static method to get active budgets for user
budgetSchema.statics.getActiveBudgets = function(userId) {
  const now = new Date();
  return this.find({
    user: userId,
    isActive: true,
    startDate: { $lte: now },
    endDate: { $gte: now }
  }).populate('category');
};

// Static method to get budgets needing alerts
budgetSchema.statics.getBudgetsNeedingAlerts = function() {
  const now = new Date();
  return this.find({
    isActive: true,
    'alerts.enabled': true,
    startDate: { $lte: now },
    endDate: { $gte: now }
  }).populate('user category');
};

// Instance method to update spent amount (supports optional session)
budgetSchema.methods.updateSpent = async function(session = null) {
  const Transaction = mongoose.model('Transaction');
  const pipeline = [
    {
      $match: {
        user: this.user,
        category: this.category,
        type: 'expense',
        date: {
          $gte: this.startDate,
          $lte: this.endDate
        },
        status: 'success'
      }
    },
    {
      $group: {
        _id: null,
        total: { $sum: '$amount' }
      }
    }
  ];
  
  const agg = Transaction.aggregate(pipeline);
  if (session) agg.session(session);
  const totalSpent = await agg;
  
  this.spent = totalSpent.length > 0 ? totalSpent[0].total : 0;
  return this.save({ session });
};

// Instance method to check if alert should be sent
budgetSchema.methods.shouldSendAlert = function() {
  const percentage = this.percentageUsed;
  const now = new Date();
  const oneHour = 60 * 60 * 1000;
  
  // Critical alert
  if (percentage >= this.alerts.thresholds.critical) {
    if (!this.alerts.lastCriticalAlert || 
        (now - this.alerts.lastCriticalAlert) > oneHour) {
      return 'critical';
    }
  }
  
  // Warning alert
  if (percentage >= this.alerts.thresholds.warning) {
    if (!this.alerts.lastWarningAlert || 
        (now - this.alerts.lastWarningAlert) > oneHour) {
      return 'warning';
    }
  }
  
  return false;
};

// Pre-save validation
budgetSchema.pre('save', function(next) {
  if (this.startDate >= this.endDate) {
    return next(new Error('End date must be after start date'));
  }
  next();
});

// Transform JSON output
budgetSchema.methods.toJSON = function() {
  const budget = this.toObject({ virtuals: true });
  budget.id = budget._id;
  delete budget._id;
  delete budget.__v;
  return budget;
};

export default mongoose.model('Budget', budgetSchema);
