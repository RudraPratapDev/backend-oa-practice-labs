module.exports = (req, res, next) => {
  req.user = { id: req.headers['x-user-id'] || 'user123' };
  next();
};
