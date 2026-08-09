require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const postRoutes = require('./routes/posts');

const app = express();
app.use(express.json());

connectDB();

// BUG 4: Error handler placed before routes.
// Errors thrown by routes will not be caught by this middleware!
app.use((err, req, res, next) => {
  console.error('Custom Error Handler:', err.stack);
  res.status(500).json({ error: 'Internal server error from custom handler' });
});

app.use('/api/posts', postRoutes);

const PORT = process.env.PORT || 3007;
const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = server;
