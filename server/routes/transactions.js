import express from 'express';
import {
  getTransactions,
  getTransaction,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getTransactionStats,
  getRecentTransactions,
  getMonthlyTrends
} from '../controllers/transactionController.js';
import {
  validateTransaction,
  validateTransactionUpdate,
  validatePagination,
  validateTransactionQuery
} from '../middleware/validation.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Apply protection to all routes
router.use(protect);

// GET routes
router.get('/', validatePagination, validateTransactionQuery, getTransactions);
router.get('/stats', getTransactionStats);
router.get('/recent', getRecentTransactions);
router.get('/trends', getMonthlyTrends);
router.get('/:id', getTransaction);

// POST routes
router.post('/', validateTransaction, createTransaction);

// PUT routes
router.put('/:id', validateTransactionUpdate, updateTransaction);

// DELETE routes
router.delete('/:id', deleteTransaction);

export default router;
