const express = require('express');
const router = express.Router();
const expenseController = require('../controllers/expenseController');

router.get('/', expenseController.getExpenses);
router.post('/', expenseController.addExpense);
router.put('/:id', expenseController.updateExpense);
router.get('/totals', expenseController.getMonthlyTotals);
router.delete('/:id', expenseController.deleteExpense);

// Feature Request Placeholder for soft delete restore
// router.post('/:id/restore', expenseController.restoreExpense);

module.exports = router;
