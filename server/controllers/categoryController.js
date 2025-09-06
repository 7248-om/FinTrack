import Category from '../models/Category.js';
import { catchAsync } from '../middleware/errorHandler.js';
import { NotFoundError, ConflictError } from '../middleware/errorHandler.js';

// @desc    Get all categories for user (including defaults)
// @route   GET /api/categories
// @access  Private
export const getCategories = catchAsync(async (req, res, next) => {
  const { type } = req.query;

  const query = {
    $or: [
      { user: req.user._id },
      { isDefault: true }
    ],
    isActive: true
  };

  if (type) query.type = { $in: [type, 'both'] };

  const categories = await Category.find(query)
    .sort({ sortOrder: 1, name: 1 });

  res.json({
    success: true,
    data: { categories }
  });
});

// @desc    Get single category
// @route   GET /api/categories/:id
// @access  Private
export const getCategory = catchAsync(async (req, res, next) => {
  const category = await Category.findOne({
    _id: req.params.id,
    $or: [
      { user: req.user._id },
      { isDefault: true }
    ],
    isActive: true
  });

  if (!category) {
    return next(new NotFoundError('Category not found'));
  }

  res.json({
    success: true,
    data: { category }
  });
});

// @desc    Create new category
// @route   POST /api/categories
// @access  Private
export const createCategory = catchAsync(async (req, res, next) => {
  const categoryData = {
    ...req.body,
    user: req.user._id,
    isDefault: false
  };

  const category = await Category.create(categoryData);

  res.status(201).json({
    success: true,
    message: 'Category created successfully',
    data: { category }
  });
});

// @desc    Update category
// @route   PUT /api/categories/:id
// @access  Private
export const updateCategory = catchAsync(async (req, res, next) => {
  const category = await Category.findOne({
    _id: req.params.id,
    user: req.user._id // Only user categories can be updated
  });

  if (!category) {
    return next(new NotFoundError('Category not found or cannot be modified'));
  }

  Object.assign(category, req.body);
  await category.save();

  res.json({
    success: true,
    message: 'Category updated successfully',
    data: { category }
  });
});

// @desc    Delete category
// @route   DELETE /api/categories/:id
// @access  Private
export const deleteCategory = catchAsync(async (req, res, next) => {
  const category = await Category.findOne({
    _id: req.params.id,
    user: req.user._id
  });

  if (!category) {
    return next(new NotFoundError('Category not found or cannot be deleted'));
  }

  // Check if category has transactions
  const hasTransactions = await category.hasTransactions();
  if (hasTransactions) {
    return next(new ConflictError('Cannot delete category that has associated transactions'));
  }

  await Category.findByIdAndDelete(req.params.id);

  res.json({
    success: true,
    message: 'Category deleted successfully'
  });
});
