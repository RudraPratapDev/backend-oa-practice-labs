# Solution

**Do not read this until you've attempted the lab!**

## Bug 1: Un-awaited async DB write
**Root Cause:**
In `src/controllers/expenseController.js`, inside `addExpense`, the `prisma.expense.create(...)` call is not `await`ed, and the function is not marked as `async`. As a result, the controller immediately sends a `200 OK` response before the database query completes.

**Fix:**
Make the controller async and await the DB call.
```javascript
exports.addExpense = async (req, res) => {
  const { description, amount, category } = req.body;
  try {
    await prisma.expense.create({
      data: {
        userId: req.user.id,
        description,
        amount,
        category
      }
    });
    res.json({ message: 'Expense added successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};
```

## Bug 2: Month calculation off-by-one
**Root Cause:**
In `getMonthlyTotals`, the code uses `d.getMonth() === month`. However, JavaScript's `Date.prototype.getMonth()` returns a 0-indexed value (0 for January, 11 for December). The user passes a 1-indexed month (`month=1` for January). Thus, they never match.

**Fix:**
Add 1 to `d.getMonth()` when comparing:
```javascript
return (d.getMonth() + 1) === month && d.getFullYear() === year;
```

## Feature Request: Soft Delete and Restore
**Implementation:**

1. In `deleteExpense` (`expenseController.js`), replace the hard delete with an update:
```javascript
await prisma.expense.update({
  where: { id },
  data: { is_deleted: true }
});
```

2. Add a new `restoreExpense` controller method:
```javascript
exports.restoreExpense = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    
    const expense = await prisma.expense.findUnique({ where: { id } });
    if (!expense || expense.userId !== req.user.id) {
      return res.status(404).json({ error: 'Not found' });
    }

    await prisma.expense.update({
      where: { id },
      data: { is_deleted: false }
    });

    res.json({ message: 'Restored successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};
```

3. Route registration in `routes/expense.js`:
```javascript
router.post('/:id/restore', expenseController.restoreExpense);
```
