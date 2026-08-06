const express = require('express');
const router = express.Router();
const Expense = require('../models/Expense');
const protect = require('../middleware/auth');

// @route   GET /api/expenses
// @desc    Get all expenses for logged in user
router.get('/', protect, async (req, res) => {
  try {
    const expenses = await Expense.find({ user: req.user.id }).sort({ date: -1 });
    res.json({ success: true, count: expenses.length, expenses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/expenses
// @desc    Add new expense
router.post('/', protect, async (req, res) => {
  try {
    const { title, amount, category, date } = req.body;

    if (!title || !amount || !category) {
      return res.status(400).json({ success: false, message: 'Please provide title, amount and category' });
    }

    const expense = await Expense.create({
      user: req.user.id,
      title,
      amount: Number(amount),
      category,
      date: date || Date.now()
    });

    res.status(201).json({ success: true, expense });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/expenses/:id
// @desc    Delete expense
router.delete('/:id', protect, async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }

    if (expense.user.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    await Expense.deleteOne({ _id: req.params.id });
    res.json({ success: true, message: 'Expense removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/expenses/summary
// @desc    Get monthly summary and category breakdown
router.get('/summary', protect, async (req, res) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    // Monthly total
    const monthlyExpenses = await Expense.find({
      user: req.user.id,
      date: { $gte: startOfMonth, $lte: endOfMonth }
    });

    const monthlyTotal = monthlyExpenses.reduce((sum, exp) => sum + exp.amount, 0);

    // Category breakdown
    const categoryBreakdown = await Expense.aggregate([
      { $match: { user: req.user.id } },
      { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { total: -1 } }
    ]);

    // All time total
    const allExpenses = await Expense.find({ user: req.user.id });
    const allTimeTotal = allExpenses.reduce((sum, exp) => sum + exp.amount, 0);

    res.json({
      success: true,
      summary: {
        monthlyTotal,
        allTimeTotal,
        monthlyCount: monthlyExpenses.length,
        totalCount: allExpenses.length,
        categoryBreakdown
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
