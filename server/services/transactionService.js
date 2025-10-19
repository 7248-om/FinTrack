import mongoose from 'mongoose';
import Transaction from '../models/Transaction.js';
import Category from '../models/Category.js';
import Budget from '../models/Budget.js';
import Wallet from '../models/Wallet.js';

const ALLOWED_FIELDS = ['amount','description','type','category','date','paymentMethod','notes','tags','location','receiver'];

import * as cache from '../utils/cache.js';

export async function createTransaction(userId, payload) {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { amount, description, type, category, date = new Date(), paymentMethod = 'cash', notes, tags, location, receiver } = payload;

    // Validate category
    const categoryDoc = await Category.findOne({
      _id: category,
      $or: [{ user: userId }, { isDefault: true }],
      isActive: true,
    }).session(session);
    if (!categoryDoc) throw new Error('Invalid category');

    // Get wallet
    const wallet = await Wallet.findOne({ user: userId }).session(session);
    if (!wallet) throw new Error('User wallet not found');

    // Create transaction in session
    const [tx] = await Transaction.create([
      {
        user: userId,
        wallet: wallet._id,
        amount,
        description,
        type,
        category,
        date,
        paymentMethod,
        notes,
        tags,
        location,
        receiver
      }
    ], { session });

    // Adjust wallet balance
    let inc = 0;
    if (type === 'income') inc = amount;
    else if (type === 'expense') inc = -amount;
    if (inc !== 0) {
      await Wallet.updateOne({ _id: wallet._id }, { $inc: { balance: inc } }, { session });
    }

    // Budget impact for expenses
    if (type === 'expense') {
      const affectedBudgets = await Budget.find({
        user: userId,
        category,
        isActive: true,
        startDate: { $lte: date },
        endDate: { $gte: date },
      }).session(session);

      if (affectedBudgets.length > 0) {
        tx.budgetImpact = { affected: true, budgets: affectedBudgets.map(b => b._id) };
        await tx.save({ session });
        for (const b of affectedBudgets) {
          await b.updateSpent(session);
        }
      }
    }

    await session.commitTransaction();

    // Invalidate report caches for this user
    await cache.invalidateByPrefix(`reports:${userId}:`);

    const populated = await Transaction.findById(tx._id)
      .populate('category', 'name icon color type');
    return populated;
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
}

export async function updateTransaction(userId, txId, updates) {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    // Find transaction
    const tx = await Transaction.findOne({ _id: txId, user: userId }).session(session);
    if (!tx) throw new Error('Transaction not found');

    const originalAmount = tx.amount;
    const originalType = tx.type;
    const originalCategory = tx.category;
    const originalDate = tx.date;

    // Apply allowed updates
    for (const key of ALLOWED_FIELDS) {
      if (updates[key] !== undefined) tx[key] = updates[key];
    }

    // Minimal audit info
    tx.lastModified = { by: userId, at: new Date(), reason: 'User update' };

    // Save tx
    await tx.save({ session });

    // Wallet delta
    let walletInc = 0;
    if (originalType === 'income') walletInc -= originalAmount;
    else if (originalType === 'expense') walletInc += originalAmount;
    if (tx.type === 'income') walletInc += tx.amount;
    else if (tx.type === 'expense') walletInc -= tx.amount;

    if (walletInc !== 0) {
      const wallet = await Wallet.findOne({ user: userId }).session(session);
      if (!wallet) throw new Error('User wallet not found');
      await Wallet.updateOne({ _id: wallet._id }, { $inc: { balance: walletInc } }, { session });
    }

    // Budgets to recompute (union of old and new contexts where expense)
    const budgetsToUpdate = [];
    const collectBudgets = async (categoryId, date) => {
      const list = await Budget.find({
        user: userId,
        category: categoryId,
        isActive: true,
        startDate: { $lte: date },
        endDate: { $gte: date },
      }).session(session);
      budgetsToUpdate.push(...list);
      return list;
    };

    if (originalType === 'expense') {
      await collectBudgets(originalCategory, originalDate);
    }
    if (tx.type === 'expense') {
      const newBudgets = await collectBudgets(tx.category, tx.date);
      // Update tx.budgetImpact to reflect new state
      tx.budgetImpact = { affected: newBudgets.length > 0, budgets: newBudgets.map(b => b._id) };
      await tx.save({ session });
    } else {
      tx.budgetImpact = { affected: false, budgets: [] };
      await tx.save({ session });
    }

    // De-duplicate budgets and recompute spent
    const seen = new Set();
    for (const b of budgetsToUpdate) {
      if (!seen.has(String(b._id))) {
        seen.add(String(b._id));
        await b.updateSpent(session);
      }
    }

    await session.commitTransaction();

    // Invalidate report caches for this user
    await cache.invalidateByPrefix(`reports:${userId}:`);

    const populated = await Transaction.findById(tx._id)
      .populate('category', 'name icon color type');
    return populated;
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
}

export async function deleteTransaction(userId, txId) {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const tx = await Transaction.findOne({ _id: txId, user: userId }).session(session);
    if (!tx) throw new Error('Transaction not found');

    // Reverse wallet effect
    let walletInc = 0;
    if (tx.type === 'income') walletInc -= tx.amount;
    else if (tx.type === 'expense') walletInc += tx.amount;

    if (walletInc !== 0) {
      const wallet = await Wallet.findOne({ user: userId }).session(session);
      if (!wallet) throw new Error('User wallet not found');
      await Wallet.updateOne({ _id: wallet._id }, { $inc: { balance: walletInc } }, { session });
    }

    // Update budgets affected
    let budgets = [];
    if (tx.budgetImpact?.affected && tx.budgetImpact.budgets?.length) {
      budgets = await Budget.find({ _id: { $in: tx.budgetImpact.budgets } }).session(session);
    } else if (tx.type === 'expense') {
      budgets = await Budget.find({
        user: userId,
        category: tx.category,
        isActive: true,
        startDate: { $lte: tx.date },
        endDate: { $gte: tx.date },
      }).session(session);
    }

    await Transaction.deleteOne({ _id: tx._id }).session(session);

    for (const b of budgets) {
      await b.updateSpent(session);
    }

    await session.commitTransaction();

    // Invalidate report caches for this user
    await cache.invalidateByPrefix(`reports:${userId}:`);
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
}
