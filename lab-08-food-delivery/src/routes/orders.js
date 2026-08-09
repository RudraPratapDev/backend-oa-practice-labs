const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const auth = require('../middlewares/auth');

router.get('/menu', orderController.getMenu);

router.use(auth);
router.post('/cart', orderController.addToCart);
router.post('/checkout', orderController.checkout);
router.patch('/:id/status', orderController.updateOrderStatus);

module.exports = router;
