const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const auth = require('../middlewares/auth');

router.use(auth);

router.get('/', taskController.getTasks);
router.post('/', taskController.createTask);
router.patch('/:id/status', taskController.updateStatus);
router.post('/:id/subtasks', taskController.addSubtask);

module.exports = router;
