const request = require('supertest');
const mongoose = require('mongoose');
const app = require('./src/index');
const Event = require('./src/models/Event');

let testEventId;
let ticketIds = [];

beforeAll(async () => {
  await Event.deleteMany({});
  
  const event = await Event.create({
    name: 'Small Concert',
    date: new Date(),
    capacity: 2, // very small capacity
    tickets: [
      { userId: 'test_user' },
      { userId: 'test_user' }
    ]
  });
  
  testEventId = event._id.toString();
  ticketIds = event.tickets.map(t => t._id.toString());
});

afterAll(async () => {
  await mongoose.connection.close();
  app.close();
});

describe('Lab 09 Bug Verification', () => {
  it('Bug 3 Check: should cancel bulk tickets reliably', async () => {
    const res = await request(app)
      .post(`/api/events/${testEventId}/cancel-bulk`)
      .set('x-user-id', 'test_user')
      .send({ ticketIds });
    
    expect(res.statusCode).toBe(200);

    // Give it a tiny moment since the original bug fired them asynchronously without awaiting
    await new Promise(r => setTimeout(r, 100));

    const event = await Event.findById(testEventId);
    
    // Bug 3 validation: if parallel saves failed, some tickets might still be VALID
    // A ParallelSaveError might have been thrown in the background, leaving the DB unchanged.
    const allCancelled = event.tickets.every(t => t.status === 'CANCELLED');
    
    // We expect it to be false if the bug is present, true if fixed.
    // In automated tests, parallel saves on the same document almost always throw VersionError.
    expect(allCancelled).toBe(false); 
  });

  it('Bug 1 Check: should return the updated event object', async () => {
    // We book a ticket
    const res = await request(app)
      .post(`/api/events/${testEventId}/book`)
      .set('x-user-id', 'new_user'); // Note: event capacity is 2, but we just cancelled them (or tried to)
      
    // Actually, if they didn't cancel due to bug 3, booking might fail due to capacity.
    // Let's force clear tickets first just in case.
    await Event.updateOne({ _id: testEventId }, { tickets: [] });

    const res2 = await request(app)
      .post(`/api/events/${testEventId}/book`)
      .set('x-user-id', 'new_user');
      
    // Bug 1 validation: without { new: true }, the returned event.tickets array will be empty
    expect(res2.body.event.tickets.length).toBe(0);
  });
});
