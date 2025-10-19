import mongoose from 'mongoose';
import Transaction from '../models/Transaction.js';
import Budget from '../models/Budget.js';
import Category from '../models/Category.js';
import Wallet from '../models/Wallet.js';
import AIInsight from '../models/AIInsight.js';
import { catchAsync } from '../middleware/errorHandler.js';
import * as cache from '../utils/cache.js';

// @desc    Get dashboard overview
// @route   GET /api/reports/dashboard
// @access  Private
export const getDashboard = catchAsync(async (req, res, next) => {
  const userId = new mongoose.Types.ObjectId(req.user._id);
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

  const cacheKey = `reports:${req.user._id}:dashboard:${now.getFullYear()}-${now.getMonth()+1}`;
  const cached = await cache.get(cacheKey);
  if (cached) {
    return res.json({ success: true, data: cached });
  }

  // Get wallet balance
  const wallet = await Wallet.findOne({ user: userId });
  
  // Get current month stats
  const currentMonthStats = await Transaction.aggregate([
    {
      $match: {
        user: userId,
        status: 'success',
        date: { $gte: startOfMonth, $lte: now }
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

  // Get last month stats for comparison
  const lastMonthStats = await Transaction.aggregate([
    {
      $match: {
        user: userId,
        status: 'success',
        date: { $gte: startOfLastMonth, $lte: endOfLastMonth }
      }
    },
    {
      $group: {
        _id: '$type',
        total: { $sum: '$amount' }
      }
    }
  ]);

  // Get active budgets
  const activeBudgets = await Budget.getActiveBudgets(userId);

  // Get recent transactions
  const recentTransactions = await Transaction.find({
    user: userId,
    status: 'success'
  })
    .populate('category', 'name icon color')
    .sort({ date: -1 })
    .limit(5);

  // Get top spending categories
  const topCategories = await Transaction.aggregate([
    {
      $match: {
        user: userId,
        status: 'success',
        type: 'expense',
        date: { $gte: startOfMonth }
      }
    },
    {
      $group: {
        _id: '$category',
        total: { $sum: '$amount' },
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
      $sort: { total: -1 }
    },
    {
      $limit: 5
    }
  ]);

  // Calculate stats
  const currentIncome = currentMonthStats.find(s => s._id === 'income')?.total || 0;
  const currentExpense = currentMonthStats.find(s => s._id === 'expense')?.total || 0;
  const lastIncome = lastMonthStats.find(s => s._id === 'income')?.total || 0;
  const lastExpense = lastMonthStats.find(s => s._id === 'expense')?.total || 0;

  const incomeChange = lastIncome ? ((currentIncome - lastIncome) / lastIncome) * 100 : 0;
  const expenseChange = lastExpense ? ((currentExpense - lastExpense) / lastExpense) * 100 : 0;

  const payload = {
    summary: {
      balance: wallet?.balance || 0,
      currentMonthIncome: currentIncome,
      currentMonthExpense: currentExpense,
      netIncome: currentIncome - currentExpense,
      incomeChange,
      expenseChange
    },
    budgets: activeBudgets,
    recentTransactions,
    topSpendingCategories: topCategories
  };

  await cache.set(cacheKey, payload, 300);

  res.json({ success: true, data: payload });
});

// @desc    Get spending analysis
// @route   GET /api/reports/spending
// @access  Private
export const getSpendingAnalysis = catchAsync(async (req, res, next) => {
  const {
    startDate = new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    endDate = new Date()
  } = req.query;

  const userId = new mongoose.Types.ObjectId(req.user._id);

  const cacheKey = `reports:${req.user._id}:spending:${new Date(startDate).toISOString().slice(0,10)}:${new Date(endDate).toISOString().slice(0,10)}`;
  const cached = await cache.get(cacheKey);
  if (cached) {
    return res.json({ success: true, data: cached });
  }

  // Category-wise spending
  const categorySpending = await Transaction.aggregate([
    {
      $match: {
        user: userId,
        status: 'success',
        type: 'expense',
        date: { $gte: new Date(startDate), $lte: new Date(endDate) }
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
      $sort: { totalAmount: -1 }
    }
  ]);

  // Daily spending trend
  const dailyTrend = await Transaction.aggregate([
    {
      $match: {
        user: userId,
        status: 'success',
        date: { $gte: new Date(startDate), $lte: new Date(endDate) }
      }
    },
    {
      $group: {
        _id: {
          date: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
          type: '$type'
        },
        amount: { $sum: '$amount' }
      }
    },
    {
      $group: {
        _id: '$_id.date',
        income: {
          $sum: { $cond: [{ $eq: ['$_id.type', 'income'] }, '$amount', 0] }
        },
        expense: {
          $sum: { $cond: [{ $eq: ['$_id.type', 'expense'] }, '$amount', 0] }
        }
      }
    },
    {
      $sort: { _id: 1 }
    }
  ]);

  const payload = { categorySpending, dailyTrend, period: { startDate, endDate } };
  await cache.set(cacheKey, payload, 300);
  res.json({ success: true, data: payload });
});

// @desc    Get AI insights
// @route   GET /api/reports/insights
// @access  Private
export const getInsights = catchAsync(async (req, res, next) => {
  const insights = await AIInsight.find({
    user: req.user._id
  })
    .sort({ createdAt: -1 })
    .limit(10);

  res.json({
    success: true,
    data: { insights }
  });
});

// @desc    Get financial summary
// @route   GET /api/reports/summary
// @access  Private
export const getFinancialSummary = catchAsync(async (req, res, next) => {
  const userId = new mongoose.Types.ObjectId(req.user._id);
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 1);

  const cacheKey = `reports:${req.user._id}:summary:${now.getFullYear()}`;
  const cached = await cache.get(cacheKey);
  if (cached) {
    return res.json({ success: true, data: cached });
  }
  
  // Yearly summary
  const yearlySummary = await Transaction.aggregate([
    {
      $match: {
        user: userId,
        status: 'success',
        date: { $gte: startOfYear }
      }
    },
    {
      $group: {
        _id: '$type',
        total: { $sum: '$amount' },
        count: { $sum: 1 },
        avgAmount: { $avg: '$amount' }
      }
    }
  ]);

  // Monthly breakdown
  const monthlyBreakdown = await Transaction.aggregate([
    {
      $match: {
        user: userId,
        status: 'success',
        date: { $gte: startOfYear }
      }
    },
    {
      $group: {
        _id: {
          month: { $month: '$date' },
          type: '$type'
        },
        total: { $sum: '$amount' }
      }
    },
    {
      $group: {
        _id: '$_id.month',
        income: {
          $sum: { $cond: [{ $eq: ['$_id.type', 'income'] }, '$total', 0] }
        },
        expense: {
          $sum: { $cond: [{ $eq: ['$_id.type', 'expense'] }, '$total', 0] }
        }
      }
    },
    {
      $addFields: {
        savings: { $subtract: ['$income', '$expense'] }
      }
    },
    {
      $sort: { _id: 1 }
    }
  ]);

  const yearlyIncome = yearlySummary.find(s => s._id === 'income')?.total || 0;
  const yearlyExpense = yearlySummary.find(s => s._id === 'expense')?.total || 0;

  const payload = {
    yearly: {
      income: yearlyIncome,
      expense: yearlyExpense,
      savings: yearlyIncome - yearlyExpense,
      transactionCount: yearlySummary.reduce((acc, s) => acc + s.count, 0)
    },
    monthlyBreakdown
  };
  await cache.set(cacheKey, payload, 300);
  res.json({ success: true, data: payload });
});
