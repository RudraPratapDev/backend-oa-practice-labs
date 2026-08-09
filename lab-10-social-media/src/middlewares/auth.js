module.exports = (req, res, next) => {
  req.user = { id: req.headers['x-user-id'] || 'user1' };
  next();
};
