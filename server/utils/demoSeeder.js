// server/utils/demoSeeder.js
import User from '../models/User.js';
import Wallet from '../models/Wallet.js';
import Category from '../models/Category.js';
import Transaction from '../models/Transaction.js';
import Budget from '../models/Budget.js';
import AIInsight from '../models/AIInsight.js';

// Demo categories with realistic financial scenarios
const DEMO_CATEGORIES = [
  // Income categories
  { name: 'Salary', type: 'income', icon: '💰', color: '#10B981' },
  { name: 'Freelance', type: 'income', icon: '💻', color: '#3B82F6' },
  { name: 'Investments', type: 'income', icon: '📈', color: '#8B5CF6' },
  { name: 'Side Hustle', type: 'income', icon: '🚀', color: '#F59E0B' },
  
  // Expense categories
  { name: 'Food & Dining', type: 'expense', icon: '🍽️', color: '#EF4444' },
  { name: 'Transportation', type: 'expense', icon: '🚗', color: '#F97316' },
  { name: 'Shopping', type: 'expense', icon: '🛍️', color: '#EC4899' },
  { name: 'Entertainment', type: 'expense', icon: '🎬', color: '#8B5CF6' },
  { name: 'Bills & Utilities', type: 'expense', icon: '⚡', color: '#6B7280' },
  { name: 'Healthcare', type: 'expense', icon: '🏥', color: '#EF4444' },
  { name: 'Education', type: 'expense', icon: '📚', color: '#3B82F6' },
  { name: 'Travel', type: 'expense', icon: '✈️', color: '#06B6D4' },
  { name: 'Subscriptions', type: 'expense', icon: '📱', color: '#8B5CF6' },
  { name: 'Groceries', type: 'expense', icon: '🛒', color: '#10B981' },
  { name: 'Fitness', type: 'expense', icon: '💪', color: '#F59E0B' }
];

// Realistic transaction scenarios for the past 3 months
const generateDemoTransactions = (userId, walletId, categories) => {
  const transactions = [];
  const now = new Date();
  
  // Helper function to get random date within last 3 months
  const getRandomDate = (daysAgo) => {
    const date = new Date(now);
    date.setDate(date.getDate() - Math.random() * daysAgo);
    return date;
  };
  
  // Get category IDs by name
  const getCategoryId = (name) => categories.find(cat => cat.name === name)?._id;
  
  // Income transactions (monthly salary, freelance work, etc.)
  const incomeTransactions = [
    // Monthly salaries (last 3 months)
    { amount: 5500, description: 'Monthly Salary - October', category: 'Salary', date: getRandomDate(15) },
    { amount: 5500, description: 'Monthly Salary - September', category: 'Salary', date: getRandomDate(45) },
    { amount: 5500, description: 'Monthly Salary - August', category: 'Salary', date: getRandomDate(75) },
    
    // Freelance work
    { amount: 1200, description: 'Website Development Project', category: 'Freelance', date: getRandomDate(10) },
    { amount: 800, description: 'Logo Design Work', category: 'Freelance', date: getRandomDate(25) },
    { amount: 600, description: 'Consulting Work', category: 'Freelance', date: getRandomDate(55) },
    
    // Investment returns
    { amount: 350, description: 'Stock Dividends', category: 'Investments', date: getRandomDate(20) },
    { amount: 280, description: 'Mutual Fund Returns', category: 'Investments', date: getRandomDate(50) },
    
    // Side hustle
    { amount: 150, description: 'Online Course Sales', category: 'Side Hustle', date: getRandomDate(8) },
    { amount: 200, description: 'Etsy Store Sales', category: 'Side Hustle', date: getRandomDate(35) }
  ];
  
  // Expense transactions (realistic spending patterns)
  const expenseTransactions = [
    // Food & Dining (frequent, varied amounts)
    { amount: 45.50, description: 'Dinner at Italian Restaurant', category: 'Food & Dining', date: getRandomDate(2) },
    { amount: 12.30, description: 'Coffee & Breakfast', category: 'Food & Dining', date: getRandomDate(1) },
    { amount: 28.75, description: 'Lunch with Colleagues', category: 'Food & Dining', date: getRandomDate(3) },
    { amount: 65.20, description: 'Weekend Brunch', category: 'Food & Dining', date: getRandomDate(5) },
    { amount: 38.40, description: 'Takeout Pizza', category: 'Food & Dining', date: getRandomDate(7) },
    { amount: 52.80, description: 'Date Night Dinner', category: 'Food & Dining', date: getRandomDate(12) },
    
    // Groceries (weekly shopping)
    { amount: 85.60, description: 'Weekly Grocery Shopping', category: 'Groceries', date: getRandomDate(3) },
    { amount: 92.40, description: 'Grocery Store - Organic Items', category: 'Groceries', date: getRandomDate(10) },
    { amount: 78.90, description: 'Costco Bulk Shopping', category: 'Groceries', date: getRandomDate(17) },
    { amount: 105.20, description: 'Whole Foods Shopping', category: 'Groceries', date: getRandomDate(24) },
    
    // Transportation
    { amount: 50.00, description: 'Gas Station Fill-up', category: 'Transportation', date: getRandomDate(4) },
    { amount: 25.50, description: 'Uber Ride to Airport', category: 'Transportation', date: getRandomDate(18) },
    { amount: 48.75, description: 'Gas for Road Trip', category: 'Transportation', date: getRandomDate(30) },
    { amount: 15.00, description: 'Parking Fees', category: 'Transportation', date: getRandomDate(14) },
    
    // Bills & Utilities (monthly recurring)
    { amount: 120.00, description: 'Electric Bill - October', category: 'Bills & Utilities', date: getRandomDate(8) },
    { amount: 89.50, description: 'Internet Bill', category: 'Bills & Utilities', date: getRandomDate(15) },
    { amount: 145.30, description: 'Phone Bill Family Plan', category: 'Bills & Utilities', date: getRandomDate(22) },
    { amount: 135.75, description: 'Water & Sewer Bill', category: 'Bills & Utilities', date: getRandomDate(38) },
    
    // Shopping
    { amount: 89.99, description: 'Amazon - Electronics', category: 'Shopping', date: getRandomDate(6) },
    { amount: 145.50, description: 'Clothing Store - Fall Wardrobe', category: 'Shopping', date: getRandomDate(16) },
    { amount: 67.25, description: 'Home Decor Items', category: 'Shopping', date: getRandomDate(28) },
    { amount: 234.80, description: 'New Headphones', category: 'Shopping', date: getRandomDate(45) },
    
    // Entertainment
    { amount: 15.99, description: 'Movie Tickets', category: 'Entertainment', date: getRandomDate(9) },
    { amount: 45.00, description: 'Concert Tickets', category: 'Entertainment', date: getRandomDate(21) },
    { amount: 32.50, description: 'Bowling Night', category: 'Entertainment', date: getRandomDate(33) },
    { amount: 28.75, description: 'Mini Golf & Arcade', category: 'Entertainment', date: getRandomDate(42) },
    
    // Subscriptions (monthly)
    { amount: 15.99, description: 'Netflix Subscription', category: 'Subscriptions', date: getRandomDate(12) },
    { amount: 9.99, description: 'Spotify Premium', category: 'Subscriptions', date: getRandomDate(19) },
    { amount: 12.99, description: 'Adobe Creative Suite', category: 'Subscriptions', date: getRandomDate(26) },
    { amount: 4.99, description: 'iCloud Storage', category: 'Subscriptions', date: getRandomDate(41) },
    
    // Healthcare
    { amount: 150.00, description: 'Dental Cleaning', category: 'Healthcare', date: getRandomDate(35) },
    { amount: 45.00, description: 'Prescription Medication', category: 'Healthcare', date: getRandomDate(48) },
    { amount: 85.50, description: 'Doctor Visit Copay', category: 'Healthcare', date: getRandomDate(62) },
    
    // Fitness
    { amount: 49.99, description: 'Gym Membership', category: 'Fitness', date: getRandomDate(11) },
    { amount: 25.00, description: 'Yoga Class Drop-in', category: 'Fitness', date: getRandomDate(23) },
    { amount: 35.75, description: 'Sports Equipment', category: 'Fitness', date: getRandomDate(37) },
    
    // Travel
    { amount: 450.00, description: 'Weekend Getaway Hotel', category: 'Travel', date: getRandomDate(29) },
    { amount: 89.50, description: 'Travel Insurance', category: 'Travel', date: getRandomDate(52) },
    { amount: 125.75, description: 'Airport Parking', category: 'Travel', date: getRandomDate(65) }
  ];
  
  // Combine and process all transactions
  const allTransactions = [
    ...incomeTransactions.map(t => ({ ...t, type: 'income' })),
    ...expenseTransactions.map(t => ({ ...t, type: 'expense' }))
  ];
  
  // Convert to proper transaction format
  allTransactions.forEach(t => {
    transactions.push({
      user: userId,
      wallet: walletId,
      type: t.type,
      amount: t.amount,
      description: t.description,
      category: getCategoryId(t.category),
      date: t.date,
      status: 'success',
      paymentMethod: ['cash', 'card', 'bank_transfer', 'digital_wallet'][Math.floor(Math.random() * 4)],
      notes: Math.random() > 0.7 ? 'Demo transaction for realistic experience' : ''
    });
  });
  
  return transactions;
};

// Generate demo budgets
const generateDemoBudgets = (userId, categories) => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  
  const getCategoryId = (name) => categories.find(cat => cat.name === name)?._id;
  
  return [
    {
      name: 'Monthly Food Budget',
      description: 'Budget for dining out and food expenses',
      user: userId,
      category: getCategoryId('Food & Dining'),
      amount: 500,
      spent: 240.65, // Will be recalculated
      period: 'monthly',
      startDate: startOfMonth,
      endDate: endOfMonth,
      alerts: {
        enabled: true,
        thresholds: { warning: 80, critical: 95 }
      }
    },
    {
      name: 'Monthly Shopping Budget',
      description: 'Budget for shopping and miscellaneous purchases',
      user: userId,
      category: getCategoryId('Shopping'),
      amount: 300,
      spent: 537.54, // Over budget scenario
      period: 'monthly',
      startDate: startOfMonth,
      endDate: endOfMonth,
      alerts: {
        enabled: true,
        thresholds: { warning: 80, critical: 95 }
      }
    },
    {
      name: 'Entertainment Budget',
      description: 'Monthly entertainment and leisure activities',
      user: userId,
      category: getCategoryId('Entertainment'),
      amount: 200,
      spent: 122.24,
      period: 'monthly',
      startDate: startOfMonth,
      endDate: endOfMonth,
      alerts: {
        enabled: true,
        thresholds: { warning: 80, critical: 95 }
      }
    },
    {
      name: 'Transportation Budget',
      description: 'Monthly transportation costs',
      user: userId,
      category: getCategoryId('Transportation'),
      amount: 250,
      spent: 139.25,
      period: 'monthly',
      startDate: startOfMonth,
      endDate: endOfMonth,
      alerts: {
        enabled: true,
        thresholds: { warning: 80, critical: 95 }
      }
    }
  ];
};

// Generate AI insights
const generateDemoInsights = (userId) => {
  return [
    {
      user: userId,
      type: 'expense_prediction',
      data: {
        category: 'Food & Dining',
        predictedAmount: 280,
        confidence: 0.85,
        timeframe: 'next_month',
        trend: 'increasing',
        message: 'Your food spending is trending upward. Consider meal planning to optimize costs.'
      }
    },
    {
      user: userId,
      type: 'recommendation',
      data: {
        category: 'Subscriptions',
        currentSpending: 43.96,
        recommendation: 'Review unused subscriptions',
        potentialSavings: 25,
        message: 'You have multiple active subscriptions. Review and cancel unused ones to save money.'
      }
    },
    {
      user: userId,
      type: 'categorization',
      data: {
        accuracy: 0.92,
        totalTransactions: 45,
        autoCategories: 41,
        message: 'AI successfully categorized 91% of your transactions automatically.'
      }
    },
    {
      user: userId,
      type: 'fraud_alert',
      data: {
        alertType: 'unusual_spending',
        category: 'Shopping',
        amount: 234.80,
        reason: 'Amount significantly higher than typical shopping transactions',
        confidence: 0.75,
        message: 'Unusual spending detected in Shopping category. Please verify this transaction.'
      }
    }
  ];
};

// Main seeder function
export const seedDemoData = async (userId) => {
  try {
    console.log('Starting demo data seeding for user:', userId);
    
    // 1. Create wallet with starting balance
    const wallet = new Wallet({
      user: userId,
      balance: 8750.50, // Realistic starting balance
      currency: 'USD'
    });
    await wallet.save();
    console.log('✅ Demo wallet created');
    
    // 2. Create categories
    const categories = [];
    for (const catData of DEMO_CATEGORIES) {
      const category = new Category({
        ...catData,
        user: userId,
        isDefault: false
      });
      await category.save();
      categories.push(category);
    }
    console.log('✅ Demo categories created');
    
    // 3. Create transactions
    const transactionData = generateDemoTransactions(userId, wallet._id, categories);
    const transactions = await Transaction.insertMany(transactionData);
    console.log(`✅ ${transactions.length} demo transactions created`);
    
    // 4. Create budgets
    const budgetData = generateDemoBudgets(userId, categories);
    const budgets = await Budget.insertMany(budgetData);
    console.log(`✅ ${budgets.length} demo budgets created`);
    
    // 5. Create AI insights
    const insightData = generateDemoInsights(userId);
    const insights = await AIInsight.insertMany(insightData);
    console.log(`✅ ${insights.length} demo AI insights created`);
    
    // 6. Update wallet balance based on transactions
    const incomeTotal = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    const expenseTotal = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    wallet.balance = 3000 + incomeTotal - expenseTotal; // Starting amount + net transactions
    await wallet.save();
    
    // 7. Update budget spent amounts based on actual transactions
    for (const budget of budgets) {
      await budget.updateSpent();
    }
    
    console.log('✅ Demo data seeding completed successfully');
    console.log(`💰 Final wallet balance: $${wallet.balance.toFixed(2)}`);
    
    return {
      wallet,
      categories: categories.length,
      transactions: transactions.length,
      budgets: budgets.length,
      insights: insights.length,
      finalBalance: wallet.balance
    };
    
  } catch (error) {
    console.error('❌ Error seeding demo data:', error);
    throw error;
  }
};

// Reset demo data (clear and reseed)
export const resetDemoData = async (userId) => {
  try {
    console.log('Resetting demo data for user:', userId);
    
    // Clean up existing demo data
    await User.cleanupDemoUserData(userId);
    
    // Reseed fresh demo data
    const result = await seedDemoData(userId);
    
    console.log('✅ Demo data reset completed');
    return result;
    
  } catch (error) {
    console.error('❌ Error resetting demo data:', error);
    throw error;
  }
};