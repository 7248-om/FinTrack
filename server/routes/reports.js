import express from 'express';
import {
  getDashboard,
  getSpendingAnalysis,
  getInsights,
  getFinancialSummary
} from '../controllers/reportsController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Apply protection to all routes
router.use(protect);

router.get('/dashboard', getDashboard);
router.get('/spending', getSpendingAnalysis);
router.get('/insights', getInsights);
router.get('/summary', getFinancialSummary);

export default router;
