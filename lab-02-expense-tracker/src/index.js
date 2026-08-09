require('dotenv').config();
const express = require('express');
const expenseRoutes = require('./routes/expense');

const app = express();
app.use(express.json());

// Auth stub middleware
app.use((req, res, next) => {
  req.user = { id: req.headers['x-user-id'] || 'user123' };
  next();
});

app.use('/api/expenses', expenseRoutes);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 3002;
const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = server;
