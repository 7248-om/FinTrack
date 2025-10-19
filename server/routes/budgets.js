import express from 'express';
import {
  getBudgets,
  getBudget,
  createBudget,
  updateBudget,
  deleteBudget,
  getActiveBudgets,
  updateBudgetSpent
} from '../controllers/budgetController.js';
import { validateBudget, validateIdParam } from '../middleware/validation.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Apply protection to all routes
router.use(protect);

router.get('/active', getActiveBudgets);

router.route('/')
  .get(getBudgets)
  .post(validateBudget, createBudget);

router.route('/:id')
  .get(validateIdParam, getBudget)
  .put(validateIdParam, validateBudget, updateBudget)
  .delete(validateIdParam, deleteBudget);

router.post('/:id/update-spent', updateBudgetSpent);

export default router;
