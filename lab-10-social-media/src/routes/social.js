const express = require('express');
const router = express.Router();
const socialController = require('../controllers/socialController');
const auth = require('../middlewares/auth');

router.get('/posts', socialController.getPosts);
router.get('/users/:id/followers/count', socialController.getFollowerCount);

router.use(auth);
router.post('/follow', socialController.followUser);

module.exports = router;
