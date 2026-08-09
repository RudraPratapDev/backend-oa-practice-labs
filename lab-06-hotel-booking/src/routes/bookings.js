const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const auth = require('../middlewares/auth');

router.get('/rooms', bookingController.getRooms);

router.use(auth);
router.post('/book', bookingController.bookRoom);
router.post('/cancel/:id', bookingController.cancelBooking);

// Feature Request endpoint placeholder
// router.get('/search', bookingController.searchRooms);

module.exports = router;
