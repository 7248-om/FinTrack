// server/models/Category.js
import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Category name is required'],
    trim: true,
    maxlength: [50, 'Category name cannot exceed 50 characters']
  },
  description: {
    type: String,
    maxlength: [200, 'Description cannot exceed 200 characters'],
    trim: true
  },
  icon: {
    type: String,
    default: '💰'
  },
  color: {
    type: String,
    default: '#3B82F6',
    match: [/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, 'Please provide a valid hex color code']
  },
  type: {
    type: String,
    required: [true, 'Category type is required'],
    enum: ['income', 'expense', 'both'],
    default: 'expense'
  },
  isDefault: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null // null for system/default categories
  },
  parentCategory: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    default: null
  },
  sortOrder: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Indexes for better performance
categorySchema.index({ user: 1, name: 1 });
categorySchema.index({ type: 1, isActive: 1 });
categorySchema.index({ isDefault: 1 });

// Virtual for subcategories
categorySchema.virtual('subcategories', {
  ref: 'Category',
  localField: '_id',
  foreignField: 'parentCategory'
});

// Static method to get default categories
categorySchema.statics.getDefaultCategories = function() {
  return this.find({ isDefault: true, isActive: true }).sort({ sortOrder: 1 });
};

// Static method to get user categories
categorySchema.statics.getUserCategories = function(userId) {
  return this.find({
    $or: [
      { user: userId },
      { isDefault: true }
    ],
    isActive: true
  }).sort({ sortOrder: 1, name: 1 });
};

// Instance method to check if category has transactions
categorySchema.methods.hasTransactions = async function() {
  const Transaction = mongoose.model('Transaction');
  const count = await Transaction.countDocuments({ category: this._id });
  return count > 0;
};

// Pre-save middleware to ensure unique category names per user
categorySchema.pre('save', async function(next) {
  if (this.isNew || this.isModified('name')) {
    const existingCategory = await this.constructor.findOne({
      name: { $regex: new RegExp(`^${this.name}$`, 'i') },
      user: this.user,
      _id: { $ne: this._id }
    });
    
    if (existingCategory) {
      const error = new Error('Category name already exists');
      error.name = 'ValidationError';
      return next(error);
    }
  }
  next();
});

// Transform JSON output
categorySchema.methods.toJSON = function() {
  const category = this.toObject();
  category.id = category._id;
  delete category._id;
  delete category.__v;
  return category;
};

export default mongoose.model('Category', categorySchema);
