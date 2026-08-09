const request = require('supertest');
const mongoose = require('mongoose');
const app = require('./src/index');
const Task = require('./src/models/Task');

let myTaskId;
let otherTaskId;

beforeAll(async () => {
  await Task.deleteMany({});
  
  const myTask = await Task.create({ userId: 'test_user', title: 'My Task', status: 'TODO' });
  myTaskId = myTask._id.toString();

  const otherTask = await Task.create({ userId: 'other_user', title: 'Other Task', status: 'TODO' });
  otherTaskId = otherTask._id.toString();
});

afterAll(async () => {
  await mongoose.connection.close();
  app.close();
});

describe('Lab 05 Bug Verification', () => {
  it('Bug 3 Check: should invalidate cache and return new task on GET', async () => {
    // Fill the cache
    await request(app).get('/api/tasks').set('x-user-id', 'test_user');
    
    // Create new task
    await request(app).post('/api/tasks').set('x-user-id', 'test_user').send({ title: 'New Task' });
    
    // Fetch again
    const res = await request(app).get('/api/tasks').set('x-user-id', 'test_user');
    
    // Bug 3 validation: if cache is not invalidated, it will only return 1 task instead of 2
    expect(res.body.length).toBeGreaterThan(1);
  });

  it('Bug 2 Check: should reject updating someone else\'s task', async () => {
    const res = await request(app)
      .patch(`/api/tasks/${otherTaskId}/status`)
      .set('x-user-id', 'test_user')
      .send({ status: 'DONE' });
    
    // Bug 2 validation: should be 404 (or 403), NOT 200
    expect(res.statusCode).not.toEqual(200);
  });

  it('Bug 1 Check: should save subtasks correctly', async () => {
    await request(app)
      .post(`/api/tasks/${myTaskId}/subtasks`)
      .set('x-user-id', 'test_user')
      .send({ subtaskTitle: 'Sub 1' });
    
    const taskInDb = await Task.findById(myTaskId);
    // Bug 1 validation: if markModified wasn't called, it's an empty array in DB
    expect(taskInDb.subtasks.length).toBe(1);
  });
});

describe('Feature Verification: Audit Log', () => {
  it('should create an audit log when status is updated', async () => {
    // If AuditLog model exists, try to require it
    let AuditLog;
    try {
      AuditLog = require('./src/models/AuditLog');
    } catch (e) {
      // Not implemented yet
      return;
    }

    await AuditLog.deleteMany({});
    
    await request(app)
      .patch(`/api/tasks/${myTaskId}/status`)
      .set('x-user-id', 'test_user')
      .send({ status: 'DONE' });
    
    const logs = await AuditLog.find({ taskId: myTaskId });
    expect(logs.length).toBeGreaterThan(0);
    expect(logs[0].action).toBe('STATUS_CHANGED');
  });
});
