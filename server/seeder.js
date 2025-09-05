import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";

import connectDB from "./config/db.js";
import User from "./models/User.js";
import Wallet from "./models/Wallet.js";
import Category from "./models/Category.js";
import Transaction from "./models/Transaction.js";
import Budget from "./models/Budget.js";
import AIInsight from "./models/AIInsight.js";
import AuditLog from "./models/AuditLog.js";

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    // Clear old data
    console.log("🧹 Clearing old data...");
    await User.deleteMany();
    await Wallet.deleteMany();
    await Category.deleteMany();
    await Transaction.deleteMany();
    await Budget.deleteMany();
    await AIInsight.deleteMany();
    await AuditLog.deleteMany();

    // Create default categories
    console.log("📂 Creating default categories...");
    const categories = await Category.insertMany([
      // Expense Categories
      { name: "Food & Dining", icon: "🍽️", color: "#FF6B6B", type: "expense", isDefault: true, sortOrder: 1 },
      { name: "Transportation", icon: "🚗", color: "#4ECDC4", type: "expense", isDefault: true, sortOrder: 2 },
      { name: "Shopping", icon: "🛍️", color: "#45B7D1", type: "expense", isDefault: true, sortOrder: 3 },
      { name: "Entertainment", icon: "🎬", color: "#F9CA24", type: "expense", isDefault: true, sortOrder: 4 },
      { name: "Bills & Utilities", icon: "⚡", color: "#6C5CE7", type: "expense", isDefault: true, sortOrder: 5 },
      { name: "Healthcare", icon: "🏥", color: "#A29BFE", type: "expense", isDefault: true, sortOrder: 6 },
      { name: "Education", icon: "🎓", color: "#FD79A8", type: "expense", isDefault: true, sortOrder: 7 },
      { name: "Travel", icon: "✈️", color: "#00B894", type: "expense", isDefault: true, sortOrder: 8 },
      { name: "Home & Garden", icon: "🏡", color: "#E17055", type: "expense", isDefault: true, sortOrder: 9 },
      { name: "Personal Care", icon: "💄", color: "#FDCB6E", type: "expense", isDefault: true, sortOrder: 10 },
      
      // Income Categories
      { name: "Salary", icon: "💼", color: "#00B894", type: "income", isDefault: true, sortOrder: 11 },
      { name: "Freelance", icon: "💻", color: "#0984E3", type: "income", isDefault: true, sortOrder: 12 },
      { name: "Investment", icon: "📈", color: "#6C5CE7", type: "income", isDefault: true, sortOrder: 13 },
      { name: "Business", icon: "🏢", color: "#A29BFE", type: "income", isDefault: true, sortOrder: 14 },
      { name: "Gift", icon: "🎁", color: "#FD79A8", type: "income", isDefault: true, sortOrder: 15 },
      { name: "Other Income", icon: "💰", color: "#FDCB6E", type: "income", isDefault: true, sortOrder: 16 }
    ]);

    // Create users
    console.log("👥 Creating users...");
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash("password123", salt);

    const users = await User.insertMany([
      {
        name: "Admin User",
        email: "admin@fintrack.com",
        password: hashedPassword,
        role: "admin",
        kycVerified: true,
        isEmailVerified: true,
        currency: "USD",
        theme: "light",
        notifications: {
          email: true,
          budget: true,
          weekly: true,
          monthly: true,
          aiInsights: true
        }
      },
      {
        name: "John Doe",
        email: "john@fintrack.com",
        password: hashedPassword,
        role: "user",
        kycVerified: true,
        isEmailVerified: true,
        currency: "USD",
        phone: "+1234567890",
        dateOfBirth: new Date("1990-05-15")
      },
      {
        name: "Jane Smith",
        email: "jane@fintrack.com",
        password: hashedPassword,
        role: "user",
        kycVerified: false,
        isEmailVerified: true,
        currency: "EUR",
        theme: "dark"
      },
      {
        name: "Bob Wilson",
        email: "bob@fintrack.com",
        password: hashedPassword,
        role: "auditor",
        kycVerified: true,
        isEmailVerified: true,
        currency: "GBP"
      }
    ]);

    // Create wallets for each user
    console.log("💳 Creating wallets...");
    const wallets = await Wallet.insertMany([
      { user: users[0]._id, balance: 50000, currency: "USD" },
      { user: users[1]._id, balance: 2500, currency: "USD" },
      { user: users[2]._id, balance: 1800, currency: "EUR" },
      { user: users[3]._id, balance: 3200, currency: "GBP" }
    ]);

    // Create budgets for John Doe
    console.log("💰 Creating sample budgets...");
    const johnUserId = users[1]._id;
    const foodCategory = categories.find(cat => cat.name === "Food & Dining")._id;
    const transportCategory = categories.find(cat => cat.name === "Transportation")._id;
    const entertainmentCategory = categories.find(cat => cat.name === "Entertainment")._id;

    const currentDate = new Date();
    const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

    const budgets = await Budget.insertMany([
      {
        name: "Food & Dining Budget",
        description: "Monthly budget for food and restaurant expenses",
        user: johnUserId,
        category: foodCategory,
        amount: 600,
        spent: 245.50,
        period: "monthly",
        startDate: startOfMonth,
        endDate: endOfMonth,
        alerts: {
          enabled: true,
          thresholds: {
            warning: 75,
            critical: 90
          }
        },
        autoRenew: true
      },
      {
        name: "Transportation Budget",
        description: "Monthly budget for gas and transportation",
        user: johnUserId,
        category: transportCategory,
        amount: 400,
        spent: 120.00,
        period: "monthly",
        startDate: startOfMonth,
        endDate: endOfMonth,
        autoRenew: true
      },
      {
        name: "Entertainment Budget",
        description: "Monthly entertainment and leisure budget",
        user: johnUserId,
        category: entertainmentCategory,
        amount: 200,
        spent: 85.75,
        period: "monthly",
        startDate: startOfMonth,
        endDate: endOfMonth,
        autoRenew: false
      }
    ]);

    // Create sample transactions for John Doe
    console.log("📊 Creating sample transactions...");
    const johnWallet = wallets.find(wallet => wallet.user.toString() === johnUserId.toString());
    const salaryCategory = categories.find(cat => cat.name === "Salary")._id;
    const shoppingCategory = categories.find(cat => cat.name === "Shopping")._id;
    const billsCategory = categories.find(cat => cat.name === "Bills & Utilities")._id;

    const sampleTransactions = [];
    const transactionDates = [];
    
    // Generate dates for the last 30 days
    for (let i = 30; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      transactionDates.push(date);
    }

    // Income transactions
    sampleTransactions.push(
      {
        user: johnUserId,
        wallet: johnWallet._id,
        type: "income",
        amount: 3500,
        description: "Monthly Salary",
        category: salaryCategory,
        date: transactionDates[0],
        status: "success",
        paymentMethod: "bank_transfer",
        tags: ["salary", "work"],
        notes: "Regular monthly salary payment"
      }
    );

    // Expense transactions
    const expenseTransactions = [
      { amount: 45.50, description: "Grocery Shopping", category: foodCategory, method: "card", tags: ["groceries"], date: transactionDates[2] },
      { amount: 25.00, description: "Gas Station", category: transportCategory, method: "card", tags: ["fuel"], date: transactionDates[3] },
      { amount: 120.00, description: "Internet Bill", category: billsCategory, method: "bank_transfer", tags: ["utilities"], date: transactionDates[5] },
      { amount: 35.75, description: "Restaurant Dinner", category: foodCategory, method: "card", tags: ["dining"], date: transactionDates[7] },
      { amount: 89.99, description: "Online Shopping", category: shoppingCategory, method: "card", tags: ["clothes"], date: transactionDates[10] },
      { amount: 15.50, description: "Coffee Shop", category: foodCategory, method: "cash", tags: ["coffee"], date: transactionDates[12] },
      { amount: 60.00, description: "Movie Tickets", category: entertainmentCategory, method: "card", tags: ["movies"], date: transactionDates[14] },
      { amount: 200.00, description: "Electricity Bill", category: billsCategory, method: "bank_transfer", tags: ["utilities"], date: transactionDates[16] },
      { amount: 32.25, description: "Lunch", category: foodCategory, method: "card", tags: ["lunch"], date: transactionDates[18] },
      { amount: 50.00, description: "Uber Ride", category: transportCategory, method: "digital_wallet", tags: ["transport"], date: transactionDates[20] }
    ];

    expenseTransactions.forEach((transaction, index) => {
      sampleTransactions.push({
        user: johnUserId,
        wallet: johnWallet._id,
        type: "expense",
        amount: transaction.amount,
        description: transaction.description,
        category: transaction.category,
        date: transaction.date,
        status: "success",
        paymentMethod: transaction.method,
        tags: transaction.tags
      });
    });

    const transactions = await Transaction.insertMany(sampleTransactions);

    // Create AI Insights
    console.log("🤖 Creating AI insights...");
    const aiInsights = await AIInsight.insertMany([
      {
        user: johnUserId,
        type: "expense_prediction",
        data: {
          prediction: {
            nextMonth: 1250.50,
            category: "Food & Dining",
            confidence: 0.85,
            factors: ["Historical spending pattern", "Current month trends"]
          }
        }
      },
      {
        user: johnUserId,
        type: "recommendation",
        data: {
          recommendation: "You could save $45 monthly by reducing restaurant expenses",
          impact: 45,
          category: "Food & Dining",
          confidence: 0.78
        }
      }
    ]);

    // Create Audit Logs
    console.log("📝 Creating audit logs...");
    const auditLogs = await AuditLog.insertMany([
      {
        actor: users[0]._id,
        action: "USER_CREATED",
        target: users[1]._id,
        targetModel: "User",
        ipAddress: "192.168.1.100",
        userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)"
      },
      {
        actor: users[1]._id,
        action: "TRANSACTION_CREATED",
        target: transactions[0]._id,
        targetModel: "Transaction",
        ipAddress: "192.168.1.101",
        userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X)"
      }
    ]);

    console.log("\n✅ Seed Data Successfully Added!");
    console.log("📊 Summary:");
    console.log(`   👥 Users: ${users.length}`);
    console.log(`   💳 Wallets: ${wallets.length}`);
    console.log(`   📂 Categories: ${categories.length}`);
    console.log(`   💰 Budgets: ${budgets.length}`);
    console.log(`   📈 Transactions: ${transactions.length}`);
    console.log(`   🤖 AI Insights: ${aiInsights.length}`);
    console.log(`   📝 Audit Logs: ${auditLogs.length}`);
    
    console.log("\n🔑 Login Credentials:");
    console.log(`   Admin: admin@fintrack.com / password123`);
    console.log(`   User: john@fintrack.com / password123`);
    console.log(`   User: jane@fintrack.com / password123`);
    console.log(`   Auditor: bob@fintrack.com / password123`);

    process.exit(0);
  } catch (error) {
    console.error(`❌ Error Seeding Data: ${error.message}`);
    console.error(error.stack);
    process.exit(1);
  }
};

seedData();

