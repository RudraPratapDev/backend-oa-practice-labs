const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const auth = require('../middlewares/auth');

router.get('/', eventController.getEvents);

router.use(auth);
router.post('/:id/book', eventController.bookTicket);
router.post('/:id/cancel-bulk', eventController.cancelBulkTickets);

module.exports = router;
