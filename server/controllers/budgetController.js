import Budget from '../models/Budget.js';
import { catchAsync } from '../middleware/errorHandler.js';
import { NotFoundError, ValidationError } from '../middleware/errorHandler.js';

// @desc    Get all budgets for user
// @route   GET /api/budgets
// @access  Private
export const getBudgets = catchAsync(async (req, res, next) => {
  const { active = true, category, period } = req.query;

  const query = { user: req.user._id };
  if (active) query.isActive = true;
  if (category) query.category = category;
  if (period) query.period = period;

  const budgets = await Budget.find(query)
    .populate('category', 'name icon color type')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    data: { budgets }
  });
});

// @desc    Get single budget
// @route   GET /api/budgets/:id
// @access  Private
export const getBudget = catchAsync(async (req, res, next) => {
  const budget = await Budget.findOne({
    _id: req.params.id,
    user: req.user._id
  }).populate('category', 'name icon color type');

  if (!budget) {
    return next(new NotFoundError('Budget not found'));
  }

  res.json({
    success: true,
    data: { budget }
  });
});

// @desc    Create new budget
// @route   POST /api/budgets
// @access  Private
export const createBudget = catchAsync(async (req, res, next) => {
  const budgetData = {
    ...req.body,
    user: req.user._id
  };

  const budget = await Budget.create(budgetData);
  await budget.populate('category', 'name icon color type');

  res.status(201).json({
    success: true,
    message: 'Budget created successfully',
    data: { budget }
  });
});

// @desc    Update budget
// @route   PUT /api/budgets/:id
// @access  Private
export const updateBudget = catchAsync(async (req, res, next) => {
  const budget = await Budget.findOne({
    _id: req.params.id,
    user: req.user._id
  });

  if (!budget) {
    return next(new NotFoundError('Budget not found'));
  }

  Object.assign(budget, req.body);
  await budget.save();
  await budget.populate('category', 'name icon color type');

  res.json({
    success: true,
    message: 'Budget updated successfully',
    data: { budget }
  });
});

// @desc    Delete budget
// @route   DELETE /api/budgets/:id
// @access  Private
export const deleteBudget = catchAsync(async (req, res, next) => {
  const budget = await Budget.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id
  });

  if (!budget) {
    return next(new NotFoundError('Budget not found'));
  }

  res.json({
    success: true,
    message: 'Budget deleted successfully'
  });
});

// @desc    Get active budgets
// @route   GET /api/budgets/active
// @access  Private
export const getActiveBudgets = catchAsync(async (req, res, next) => {
  const budgets = await Budget.getActiveBudgets(req.user._id);

  res.json({
    success: true,
    data: { budgets }
  });
});

// @desc    Update budget spent amount
// @route   POST /api/budgets/:id/update-spent
// @access  Private
export const updateBudgetSpent = catchAsync(async (req, res, next) => {
  const budget = await Budget.findOne({
    _id: req.params.id,
    user: req.user._id
  });

  if (!budget) {
    return next(new NotFoundError('Budget not found'));
  }

  await budget.updateSpent();

  res.json({
    success: true,
    message: 'Budget spending updated successfully',
    data: { budget }
  });
});
