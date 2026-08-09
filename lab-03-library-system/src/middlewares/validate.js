exports.validateBorrow = (req, res, next) => {
  const { bookId } = req.body;
  if (!bookId || typeof bookId !== 'string' || bookId.length !== 24) {
    return res.status(400).json({ error: 'Invalid or missing bookId' });
  }
  next();
};
