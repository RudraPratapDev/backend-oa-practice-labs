const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const auth = require('../middlewares/auth');

// BUG 3: Missing auth middleware on specific routes because it's applied selectively and forgotten
router.get('/', auth, cartController.getCart);
router.post('/add', auth, cartController.addToCart);
router.post('/checkout', auth, cartController.checkout);

// Missing `auth` here! Anyone can remove items.
router.delete('/remove/:id', cartController.removeItem);

module.exports = router;
