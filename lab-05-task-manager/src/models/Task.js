const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  title: String,
  status: { type: String, enum: ['TODO', 'IN_PROGRESS', 'DONE'], default: 'TODO' },
  // Mixed type used for subtasks
  subtasks: { type: mongoose.Schema.Types.Mixed, default: [] }
});

module.exports = mongoose.model('Task', taskSchema);
