import express from 'express';
import {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory
} from '../controllers/categoryController.js';
import { validateCategory, validateIdParam } from '../middleware/validation.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Apply protection to all routes
router.use(protect);

router.route('/')
  .get(getCategories)
  .post(validateCategory, createCategory);

router.route('/:id')
  .get(validateIdParam, getCategory)
  .put(validateIdParam, validateCategory, updateCategory)
  .delete(validateIdParam, deleteCategory);

export default router;
