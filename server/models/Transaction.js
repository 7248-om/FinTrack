// server/models/Transaction.js
import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    user: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
      required: [true, 'User is required'],
      index: true
    },
    wallet: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "Wallet", 
      required: [true, 'Wallet is required'] 
    },

    // Transaction Details
    type: {
      type: String,
      enum: ["income", "expense", "transfer"],
      required: [true, 'Transaction type is required']
    },
    
    amount: { 
      type: Number, 
      required: [true, 'Amount is required'],
      min: [0, 'Amount must be positive']
    },
    
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters']
    },
    
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required']
    },
    
    date: {
      type: Date,
      default: Date.now,
      required: true,
      index: true
    },

    // Transaction Status
    status: {
      type: String,
      enum: ["success", "failed", "pending"],
      default: "success",
    },

    // Additional Details
    notes: {
      type: String,
      maxlength: [1000, 'Notes cannot exceed 1000 characters']
    },
    
    tags: [{
      type: String,
      trim: true,
      maxlength: [30, 'Tag cannot exceed 30 characters']
    }],
    
    location: {
      name: String,
      coordinates: {
        latitude: Number,
        longitude: Number
      },
      address: String
    },
    
    // Payment Method
    paymentMethod: {
      type: String,
      enum: ['cash', 'card', 'bank_transfer', 'digital_wallet', 'other'],
      default: 'cash'
    },
    
    // For transfers
    receiver: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User" 
    },
    receiverWallet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Wallet"
    },
    
    // Transaction References
    referenceId: { 
      type: String, 
      unique: true,
      sparse: true // allows multiple null values
    },
    externalId: String, // for imported transactions
    
    // Recurring Transaction
    isRecurring: {
      type: Boolean,
      default: false
    },
    recurringData: {
      frequency: {
        type: String,
        enum: ['daily', 'weekly', 'monthly', 'quarterly', 'yearly']
      },
      nextDate: Date,
      endDate: Date,
      parentTransaction: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Transaction'
      }
    },
    
    // AI & Analysis
    aiFlagged: { 
      type: Boolean, 
      default: false 
    },
    aiFlags: [{
      type: {
        type: String,
        enum: ['anomaly', 'duplicate', 'suspicious_amount', 'unusual_category']
      },
      confidence: {
        type: Number,
        min: 0,
        max: 1
      },
      reason: String,
      timestamp: {
        type: Date,
        default: Date.now
      }
    }],
    
    aiCategorized: {
      type: Boolean,
      default: false
    },
    
    // File Attachments
    attachments: [{
      filename: String,
      originalName: String,
      mimetype: String,
      size: Number,
      url: String,
      uploadDate: {
        type: Date,
        default: Date.now
      }
    }],
    
    // Budget Integration
    budgetImpact: {
      affected: {
        type: Boolean,
        default: false
      },
      budgets: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Budget'
      }]
    },
    
    // Audit Trail
    lastModified: {
      by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      at: {
        type: Date,
        default: Date.now
      },
      reason: String
    }
  },
  { 
    timestamps: true 
  }
);

// Indexes for better performance
transactionSchema.index({ user: 1, date: -1 });
transactionSchema.index({ user: 1, category: 1 });
transactionSchema.index({ user: 1, type: 1 });
transactionSchema.index({ date: -1 });
transactionSchema.index({ status: 1 });
transactionSchema.index({ aiFlagged: 1 });
transactionSchema.index({ referenceId: 1 }, { sparse: true });

// Virtual for formatted amount
transactionSchema.virtual('formattedAmount').get(function() {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(this.amount);
});

// Static method to get user transactions with pagination
transactionSchema.statics.getUserTransactions = function(userId, options = {}) {
  const {
    page = 1,
    limit = 20,
    startDate,
    endDate,
    category,
    type,
    status = 'success'
  } = options;
  
  const query = { user: userId, status };
  
  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate);
    if (endDate) query.date.$lte = new Date(endDate);
  }
  
  if (category) query.category = category;
  if (type) query.type = type;
  
  const skip = (page - 1) * limit;
  
  return this.find(query)
    .populate('category', 'name icon color')
    .populate('receiver', 'name email')
    .sort({ date: -1 })
    .skip(skip)
    .limit(limit);
};

// Static method to get spending summary
transactionSchema.statics.getSpendingSummary = function(userId, startDate, endDate) {
  return this.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(userId),
        date: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        },
        status: 'success'
      }
    },
    {
      $group: {
        _id: '$type',
        total: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    }
  ]);
};

// Instance method to check for duplicates
transactionSchema.methods.checkForDuplicates = async function() {
  const timeRange = 5 * 60 * 1000; // 5 minutes
  const startTime = new Date(this.date.getTime() - timeRange);
  const endTime = new Date(this.date.getTime() + timeRange);
  
  const duplicates = await this.constructor.find({
    _id: { $ne: this._id },
    user: this.user,
    amount: this.amount,
    type: this.type,
    category: this.category,
    date: {
      $gte: startTime,
      $lte: endTime
    }
  });
  
  return duplicates.length > 0;
};

// Pre-save middleware to generate reference ID and check for duplicates
transactionSchema.pre('save', async function(next) {
  if (this.isNew && !this.referenceId) {
    // Generate unique reference ID
    const prefix = this.type.toUpperCase().substring(0, 3);
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.random().toString(36).substr(2, 4).toUpperCase();
    this.referenceId = `${prefix}${timestamp}${random}`;
  }
  
  // Check for potential duplicates and flag
  if (this.isNew) {
    const isDuplicate = await this.checkForDuplicates();
    if (isDuplicate) {
      this.aiFlags.push({
        type: 'duplicate',
        confidence: 0.8,
        reason: 'Similar transaction found within 5 minutes',
        timestamp: new Date()
      });
      this.aiFlagged = true;
    }
  }
  
  next();
});

// Transform JSON output
transactionSchema.methods.toJSON = function() {
  const transaction = this.toObject({ virtuals: true });
  transaction.id = transaction._id;
  delete transaction._id;
  delete transaction.__v;
  return transaction;
};

export default mongoose.model("Transaction", transactionSchema);

