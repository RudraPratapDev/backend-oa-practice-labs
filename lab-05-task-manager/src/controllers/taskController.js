const Task = require('../models/Task');

// In-memory cache for tasks
const taskCache = {};

exports.getTasks = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // BUG 3: Stale read because cache is never invalidated on write
    if (taskCache[userId]) {
      return res.json(taskCache[userId]);
    }

    const tasks = await Task.find({ userId });
    taskCache[userId] = tasks;

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.createTask = async (req, res) => {
  try {
    const { title } = req.body;
    const task = new Task({ userId: req.user.id, title });
    await task.save();
    res.json({ message: 'Task created', task });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // BUG 2: Missing ownership check! Anyone can update any task if they know the ID.
    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    task.status = status;
    await task.save();

    res.json({ message: 'Status updated', task });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.addSubtask = async (req, res) => {
  try {
    const { id } = req.params;
    const { subtaskTitle } = req.body;

    const task = await Task.findOne({ _id: id, userId: req.user.id });
    if (!task) return res.status(404).json({ error: 'Task not found' });

    task.subtasks.push({ title: subtaskTitle, completed: false });
    
    // BUG 1: Pushing to a Mixed array without calling markModified()
    // Mongoose does not detect this change, so it won't be saved to the database.
    await task.save();

    res.json({ message: 'Subtask added', task });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};
