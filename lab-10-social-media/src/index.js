require('dotenv').config();
const express = require('express');
const socialRoutes = require('./routes/social');

const app = express();
app.use(express.json());

app.use('/api', socialRoutes);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 3010;
const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = server;
