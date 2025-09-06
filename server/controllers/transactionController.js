import mongoose from 'mongoose';
import Transaction from '../models/Transaction.js';
import Category from '../models/Category.js';
import Budget from '../models/Budget.js';
import Wallet from '../models/Wallet.js';
import { catchAsync } from '../middleware/errorHandler.js';
import { NotFoundError, ValidationError } from '../middleware/errorHandler.js';

// @desc    Get all transactions for user
// @route   GET /api/transactions
// @access  Private
export const getTransactions = catchAsync(async (req, res, next) => {
  const {
    page = 1,
    limit = 20,
    startDate,
    endDate,
    category,
    type,
    status = 'success',
    minAmount,
    maxAmount,
    search
  } = req.query;

  // Build query
  const query = { user: req.user._id, status };

  // Date range filter
  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate);
    if (endDate) query.date.$lte = new Date(endDate);
  }

  // Other filters
  if (category) query.category = category;
  if (type) query.type = type;

  // Amount range filter
  if (minAmount || maxAmount) {
    query.amount = {};
    if (minAmount) query.amount.$gte = parseFloat(minAmount);
    if (maxAmount) query.amount.$lte = parseFloat(maxAmount);
  }

  // Search filter
  if (search) {
    query.$or = [
      { description: { $regex: search, $options: 'i' } },
      { notes: { $regex: search, $options: 'i' } },
      { tags: { $in: [new RegExp(search, 'i')] } }
    ];
  }

  // Calculate skip
  const skip = (page - 1) * limit;

  // Get transactions with pagination
  const [transactions, totalCount] = await Promise.all([
    Transaction.find(query)
      .populate('category', 'name icon color type')
      .populate('receiver', 'name email')
      .sort({ date: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    Transaction.countDocuments(query)
  ]);

  // Calculate pagination info
  const totalPages = Math.ceil(totalCount / limit);
  const hasNext = page < totalPages;
  const hasPrev = page > 1;

  res.json({
    success: true,
    data: {
      transactions,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalCount,
        limit: parseInt(limit),
        hasNext,
        hasPrev
      }
    }
  });
});

// @desc    Get single transaction
// @route   GET /api/transactions/:id
// @access  Private
export const getTransaction = catchAsync(async (req, res, next) => {
  const transaction = await Transaction.findOne({
    _id: req.params.id,
    user: req.user._id
  })
    .populate('category', 'name icon color type')
    .populate('receiver', 'name email')
    .populate('budgetImpact.budgets', 'name amount');

  if (!transaction) {
    return next(new NotFoundError('Transaction not found'));
  }

  res.json({
    success: true,
    data: {
      transaction
    }
  });
});

// @desc    Create new transaction
// @route   POST /api/transactions
// @access  Private
export const createTransaction = catchAsync(async (req, res, next) => {
  const {
    amount,
    description,
    type,
    category,
    date = new Date(),
    paymentMethod = 'cash',
    notes,
    tags,
    location,
    receiver
  } = req.body;

  // Verify category exists and belongs to user or is default
  const categoryDoc = await Category.findOne({
    _id: category,
    $or: [
      { user: req.user._id },
      { isDefault: true }
    ],
    isActive: true
  });

  if (!categoryDoc) {
    return next(new ValidationError('Invalid category'));
  }

  // Get user's wallet
  const wallet = await Wallet.findOne({ user: req.user._id });
  if (!wallet) {
    return next(new NotFoundError('User wallet not found'));
  }

  // Create transaction
  const transaction = await Transaction.create({
    user: req.user._id,
    wallet: wallet._id,
    amount,
    description,
    type,
    category,
    date,
    paymentMethod,
    notes,
    tags,
    location,
    receiver
  });

  // Update wallet balance
  if (type === 'income') {
    wallet.balance += amount;
  } else if (type === 'expense') {
    wallet.balance -= amount;
  }
  
  await wallet.save();

  // Update affected budgets for expenses
  if (type === 'expense') {
    const affectedBudgets = await Budget.find({
      user: req.user._id,
      category,
      isActive: true,
      startDate: { $lte: date },
      endDate: { $gte: date }
    });

    if (affectedBudgets.length > 0) {
      // Update transaction with budget impact
      transaction.budgetImpact = {
        affected: true,
        budgets: affectedBudgets.map(b => b._id)
      };
      await transaction.save();

      // Update budget spent amounts
      for (const budget of affectedBudgets) {
        await budget.updateSpent();
      }
    }
  }

  // Populate the created transaction
  const populatedTransaction = await Transaction.findById(transaction._id)
    .populate('category', 'name icon color type');

  res.status(201).json({
    success: true,
    message: 'Transaction created successfully',
    data: {
      transaction: populatedTransaction
    }
  });
});

// @desc    Update transaction
// @route   PUT /api/transactions/:id
// @access  Private
export const updateTransaction = catchAsync(async (req, res, next) => {
  const transaction = await Transaction.findOne({
    _id: req.params.id,
    user: req.user._id
  });

  if (!transaction) {
    return next(new NotFoundError('Transaction not found'));
  }

  // Store original values for wallet balance adjustment
  const originalAmount = transaction.amount;
  const originalType = transaction.type;

  // Update allowed fields
  const allowedFields = [
    'amount', 'description', 'type', 'category', 'date', 
    'paymentMethod', 'notes', 'tags', 'location'
  ];

  allowedFields.forEach(field => {
    if (req.body[field] !== undefined) {
      transaction[field] = req.body[field];
    }
  });

  // Add to audit trail
  transaction.lastModified = {
    by: req.user._id,
    at: new Date(),
    reason: 'User update'
  };

  await transaction.save();

  // Update wallet balance based on the change
  const wallet = await Wallet.findOne({ user: req.user._id });
  
  // Reverse original transaction effect
  if (originalType === 'income') {
    wallet.balance -= originalAmount;
  } else if (originalType === 'expense') {
    wallet.balance += originalAmount;
  }

  // Apply new transaction effect
  if (transaction.type === 'income') {
    wallet.balance += transaction.amount;
  } else if (transaction.type === 'expense') {
    wallet.balance -= transaction.amount;
  }

  await wallet.save();

  // Update affected budgets if expense
  if (transaction.type === 'expense') {
    const affectedBudgets = await Budget.find({
      user: req.user._id,
      category: transaction.category,
      isActive: true,
      startDate: { $lte: transaction.date },
      endDate: { $gte: transaction.date }
    });

    for (const budget of affectedBudgets) {
      await budget.updateSpent();
    }
  }

  const updatedTransaction = await Transaction.findById(transaction._id)
    .populate('category', 'name icon color type');

  res.json({
    success: true,
    message: 'Transaction updated successfully',
    data: {
      transaction: updatedTransaction
    }
  });
});

// @desc    Delete transaction
// @route   DELETE /api/transactions/:id
// @access  Private
export const deleteTransaction = catchAsync(async (req, res, next) => {
  const transaction = await Transaction.findOne({
    _id: req.params.id,
    user: req.user._id
  });

  if (!transaction) {
    return next(new NotFoundError('Transaction not found'));
  }

  // Update wallet balance by reversing the transaction
  const wallet = await Wallet.findOne({ user: req.user._id });
  
  if (transaction.type === 'income') {
    wallet.balance -= transaction.amount;
  } else if (transaction.type === 'expense') {
    wallet.balance += transaction.amount;
  }
  
  await wallet.save();

  // Update affected budgets
  if (transaction.budgetImpact.affected) {
    const affectedBudgets = await Budget.find({
      _id: { $in: transaction.budgetImpact.budgets }
    });

    for (const budget of affectedBudgets) {
      await budget.updateSpent();
    }
  }

  await Transaction.findByIdAndDelete(req.params.id);

  res.json({
    success: true,
    message: 'Transaction deleted successfully'
  });
});

// @desc    Get transaction statistics
// @route   GET /api/transactions/stats
// @access  Private
export const getTransactionStats = catchAsync(async (req, res, next) => {
  const {
    startDate = new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    endDate = new Date()
  } = req.query;

  const userId = new mongoose.Types.ObjectId(req.user._id);

  const stats = await Transaction.aggregate([
    {
      $match: {
        user: userId,
        status: 'success',
        date: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      }
    },
    {
      $group: {
        _id: '$type',
        totalAmount: { $sum: '$amount' },
        count: { $sum: 1 },
        avgAmount: { $avg: '$amount' }
      }
    }
  ]);

  // Get category breakdown
  const categoryStats = await Transaction.aggregate([
    {
      $match: {
        user: userId,
        status: 'success',
        type: 'expense',
        date: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      }
    },
    {
      $group: {
        _id: '$category',
        totalAmount: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    },
    {
      $lookup: {
        from: 'categories',
        localField: '_id',
        foreignField: '_id',
        as: 'category'
      }
    },
    {
      $unwind: '$category'
    },
    {
      $project: {
        _id: 1,
        totalAmount: 1,
        count: 1,
        category: {
          name: '$category.name',
          icon: '$category.icon',
          color: '$category.color'
        }
      }
    },
    {
      $sort: { totalAmount: -1 }
    }
  ]);

  // Calculate totals
  const income = stats.find(s => s._id === 'income');
  const expense = stats.find(s => s._id === 'expense');

  const summary = {
    totalIncome: income?.totalAmount || 0,
    totalExpense: expense?.totalAmount || 0,
    netIncome: (income?.totalAmount || 0) - (expense?.totalAmount || 0),
    transactionCount: stats.reduce((acc, s) => acc + s.count, 0),
    avgTransactionAmount: stats.reduce((acc, s) => acc + s.avgAmount, 0) / stats.length || 0
  };

  res.json({
    success: true,
    data: {
      summary,
      categoryBreakdown: categoryStats,
      period: {
        startDate,
        endDate
      }
    }
  });
});

// @desc    Get recent transactions
// @route   GET /api/transactions/recent
// @access  Private
export const getRecentTransactions = catchAsync(async (req, res, next) => {
  const { limit = 10 } = req.query;

  const transactions = await Transaction.find({
    user: req.user._id,
    status: 'success'
  })
    .populate('category', 'name icon color')
    .sort({ date: -1 })
    .limit(parseInt(limit));

  res.json({
    success: true,
    data: {
      transactions
    }
  });
});

// @desc    Get monthly trends
// @route   GET /api/transactions/trends
// @access  Private
export const getMonthlyTrends = catchAsync(async (req, res, next) => {
  const { months = 6 } = req.query;
  const userId = new mongoose.Types.ObjectId(req.user._id);

  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - parseInt(months));

  const trends = await Transaction.aggregate([
    {
      $match: {
        user: userId,
        status: 'success',
        date: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: {
          year: { $year: '$date' },
          month: { $month: '$date' },
          type: '$type'
        },
        totalAmount: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    },
    {
      $group: {
        _id: {
          year: '$_id.year',
          month: '$_id.month'
        },
        income: {
          $sum: {
            $cond: [{ $eq: ['$_id.type', 'income'] }, '$totalAmount', 0]
          }
        },
        expense: {
          $sum: {
            $cond: [{ $eq: ['$_id.type', 'expense'] }, '$totalAmount', 0]
          }
        },
        transactionCount: { $sum: '$count' }
      }
    },
    {
      $addFields: {
        netIncome: { $subtract: ['$income', '$expense'] },
        date: {
          $dateFromParts: {
            year: '$_id.year',
            month: '$_id.month'
          }
        }
      }
    },
    {
      $sort: { date: 1 }
    }
  ]);

  res.json({
    success: true,
    data: {
      trends
    }
  });
});
