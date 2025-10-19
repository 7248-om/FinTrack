import mongoose from 'mongoose';
import Transaction from '../models/Transaction.js';
import { catchAsync } from '../middleware/errorHandler.js';
import { NotFoundError, ValidationError } from '../middleware/errorHandler.js';
import * as transactionService from '../services/transactionService.js';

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
  const tx = await transactionService.createTransaction(req.user._id, req.body);
  res.status(201).json({
    success: true,
    message: 'Transaction created successfully',
    data: { transaction: tx }
  });
});

// @desc    Update transaction
// @route   PUT /api/transactions/:id
// @access  Private
export const updateTransaction = catchAsync(async (req, res, next) => {
  const tx = await transactionService.updateTransaction(req.user._id, req.params.id, req.body);
  res.json({
    success: true,
    message: 'Transaction updated successfully',
    data: { transaction: tx }
  });
});

// @desc    Delete transaction
// @route   DELETE /api/transactions/:id
// @access  Private
export const deleteTransaction = catchAsync(async (req, res, next) => {
  await transactionService.deleteTransaction(req.user._id, req.params.id);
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
