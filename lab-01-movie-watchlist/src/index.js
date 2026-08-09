require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const watchlistRoutes = require('./routes/watchlist');

const app = express();
app.use(express.json());

connectDB();

app.use('/api/watchlist', watchlistRoutes);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something broke!' });
});

const PORT = process.env.PORT || 3001;
const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = server;
