const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.getExpenses = async (req, res) => {
  try {
    const expenses = await prisma.expense.findMany({
      where: { userId: req.user.id, is_deleted: false }
    });
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.addExpense = (req, res) => {
  const { description, amount, category } = req.body;
  
  // BUG 1: Un-awaited async DB write. The promise is not awaited.
  // res.json fires before the record might be fully persisted or error out.
  prisma.expense.create({
    data: {
      userId: req.user.id,
      description,
      amount,
      category
    }
  }).catch(console.error);

  res.json({ message: 'Expense added successfully' });
};

exports.updateExpense = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { description, amount, category } = req.body;

    const expense = await prisma.expense.findUnique({ where: { id } });
    if (!expense || expense.userId !== req.user.id) {
      return res.status(404).json({ error: 'Not found' });
    }

    const updated = await prisma.expense.update({
      where: { id },
      data: { description, amount, category }
    });

    res.json({ message: 'Updated', expense: updated });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getMonthlyTotals = async (req, res) => {
  try {
    const month = parseInt(req.query.month); // 1-12
    const year = parseInt(req.query.year) || new Date().getFullYear();
    
    if (!month) return res.status(400).json({ error: 'Month required' });

    const expenses = await prisma.expense.findMany({
      where: { userId: req.user.id, is_deleted: false }
    });

    // BUG 2: Incorrect month filtering due to 0-indexed getMonth() vs 1-indexed query
    const monthlyExpenses = expenses.filter(e => {
      const d = new Date(e.date);
      // d.getMonth() returns 0 for Jan, but user passes 1. So it never matches.
      return d.getMonth() === month && d.getFullYear() === year;
    });

    const total = monthlyExpenses.reduce((acc, curr) => acc + curr.amount, 0);

    res.json({ month, year, total });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.deleteExpense = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    
    const expense = await prisma.expense.findUnique({ where: { id } });
    if (!expense || expense.userId !== req.user.id) {
      return res.status(404).json({ error: 'Not found' });
    }

    // Hard delete for now
    await prisma.expense.delete({ where: { id } });

    res.json({ message: 'Deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};
