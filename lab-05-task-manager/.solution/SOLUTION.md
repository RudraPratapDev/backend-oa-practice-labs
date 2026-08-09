# Solution

**Do not read this until you've attempted the lab!**

## Bug 1: Mutating a Mixed type without markModified
**Root Cause:**
In `src/controllers/taskController.js`, `addSubtask` pushes an item into the `subtasks` array. However, `subtasks` is defined as `mongoose.Schema.Types.Mixed` in the schema. Mongoose cannot automatically detect changes to deeply nested objects or Mixed types when using array mutation methods like `push`.

**Fix:**
Call `task.markModified('subtasks')` before `await task.save()`.
```javascript
task.subtasks.push({ title: subtaskTitle, completed: false });
task.markModified('subtasks');
await task.save();
```

## Bug 2: Missing ownership check
**Root Cause:**
In `updateStatus`, the code finds the task by ID:
```javascript
const task = await Task.findById(id);
```
It does not verify that `task.userId === req.user.id`. Therefore, any authenticated user can update any task if they know its ID.

**Fix:**
Check ownership before updating:
```javascript
const task = await Task.findById(id);
if (!task || task.userId !== req.user.id) {
  return res.status(404).json({ error: 'Task not found' });
}
```

## Bug 3: Stale read from in-memory cache
**Root Cause:**
In `getTasks`, a simple in-memory cache (`taskCache`) is used to store fetched tasks for a user. However, when a user creates a new task (or updates one), the cache is never invalidated. Subsequent `GET` requests hit the cache and return stale data.

**Fix:**
Invalidate the cache when writing data. 
At the top of `taskController.js`:
```javascript
// Export it so other functions can clear it, or just clear it locally
```
In `createTask` (and ideally other mutative endpoints):
```javascript
delete taskCache[req.user.id];
```

## Feature Request: Audit Log
**Implementation:**
1. Create `src/models/AuditLog.js`:
```javascript
const mongoose = require('mongoose');
const auditLogSchema = new mongoose.Schema({
  taskId: { type: mongoose.Schema.Types.ObjectId, ref: 'Task' },
  userId: String,
  action: String,
  timestamp: { type: Date, default: Date.now }
});
module.exports = mongoose.model('AuditLog', auditLogSchema);
```
2. In `taskController.js`:
```javascript
const AuditLog = require('../models/AuditLog');

// inside updateStatus
await AuditLog.create({ taskId: task._id, userId: req.user.id, action: 'STATUS_CHANGED' });

// inside addSubtask
await AuditLog.create({ taskId: task._id, userId: req.user.id, action: 'SUBTASK_ADDED' });
```
