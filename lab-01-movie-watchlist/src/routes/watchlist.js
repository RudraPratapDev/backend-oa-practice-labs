const express = require('express');
const router = express.Router();
const watchlistController = require('../controllers/watchlistController');
const auth = require('../middlewares/auth');

router.use(auth);

router.get('/', watchlistController.getWatchlist);
router.post('/add', watchlistController.addMovie);
router.delete('/:movieId', watchlistController.removeMovie);
router.patch('/:movieId/watched', watchlistController.markWatched);

module.exports = router;
