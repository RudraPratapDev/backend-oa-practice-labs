const express = require('express');
const router = express.Router();
const libraryController = require('../controllers/libraryController');
const { validateBorrow } = require('../middlewares/validate');
const auth = require('../middlewares/auth');

router.use(auth);

router.get('/', libraryController.getBooks);

// BUG 2: Middleware ordering error. validateBorrow runs AFTER borrowBook.
// Since borrowBook sends a response, validateBorrow is never reached, allowing bad data.
router.post('/borrow', libraryController.borrowBook, validateBorrow);

router.post('/return/:bookId', libraryController.returnBook);

module.exports = router;
