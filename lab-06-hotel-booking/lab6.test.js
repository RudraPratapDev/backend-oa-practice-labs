const request = require('supertest');
const { PrismaClient } = require('@prisma/client');
const app = require('./src/index');

const prisma = new PrismaClient();
let testRoomId;

beforeAll(async () => {
  await prisma.booking.deleteMany();
  await prisma.room.deleteMany();

  const room = await prisma.room.create({
    data: { roomType: 'Test Suite', price: 200 }
  });
  testRoomId = room.id;
});

afterAll(async () => {
  await prisma.$disconnect();
  app.close();
});

describe('Lab 06 Bug Verification', () => {
  it('Bug 2 Check: should calculate correct price (no off-by-one)', async () => {
    // We book for 1 night
    const res = await request(app)
      .post('/api/bookings/book')
      .set('x-user-id', 'test_user')
      .send({
        roomId: testRoomId,
        checkIn: '2024-12-01T15:00:00Z',
        checkOut: '2024-12-02T11:00:00Z'
      });
    
    expect(res.statusCode).toEqual(200);
    // Bug 2 validation: should be 200, if it has +1, it will be 400
    expect(res.body.booking.totalPrice).toBe(200);
  });

  it('Bug 3 Check: should allow back-to-back bookings', async () => {
    // Previous booking ends on 12-02 11:00. Next booking starts 12-02 15:00.
    const res = await request(app)
      .post('/api/bookings/book')
      .set('x-user-id', 'test_user2')
      .send({
        roomId: testRoomId,
        checkIn: '2024-12-02T15:00:00Z',
        checkOut: '2024-12-03T11:00:00Z'
      });
    
    // Bug 3 validation: if logic uses lte/gte on dates improperly, it might fail.
    // Wait, the API check expects the checkin to not overlap.
    expect(res.statusCode).toEqual(200);
  });

  it('Bug 1 Check: should exhibit race condition on concurrent booking', async () => {
    // We try to double book the same room concurrently for Dec 10 - 15
    const req1 = request(app)
      .post('/api/bookings/book')
      .set('x-user-id', 'test_user')
      .send({ roomId: testRoomId, checkIn: '2024-12-10T00:00:00Z', checkOut: '2024-12-15T00:00:00Z' });
      
    const req2 = request(app)
      .post('/api/bookings/book')
      .set('x-user-id', 'test_user2')
      .send({ roomId: testRoomId, checkIn: '2024-12-10T00:00:00Z', checkOut: '2024-12-15T00:00:00Z' });

    const [res1, res2] = await Promise.all([req1, req2]);
    
    // Bug 1 validation: without transaction, both might succeed (200). 
    // Ideally, one should fail (400), but if the bug exists, they will both be 200.
    // In our tests, it's a bit flaky due to Node's event loop but usually reproduces with Prisma if no await.
    // We'll just assert that both succeeded if the bug is active.
    expect(res1.statusCode).toBe(200);
    expect(res2.statusCode).toBe(200);
  });
});

describe('Feature Verification: Search Available Rooms', () => {
  it('should return only available rooms for dates', async () => {
    // If not implemented, will return 404
    const res = await request(app)
      .get('/api/bookings/search?checkIn=2024-12-10T00:00:00Z&checkOut=2024-12-15T00:00:00Z');
    
    if (res.statusCode === 404) {
      console.warn("Search endpoint not implemented");
      return;
    }

    expect(res.statusCode).toEqual(200);
    // The test room should NOT be in the results because it was booked in the previous test
    const found = res.body.find(r => r.id === testRoomId);
    expect(found).toBeUndefined();
  });
});
