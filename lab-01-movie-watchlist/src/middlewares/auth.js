module.exports = (req, res, next) => {
  // Mock authentication - assume user 1 is always logged in if no header provided
  const userId = req.headers['x-user-id'] || 'user123';
  req.user = { id: userId };
  next();
};
