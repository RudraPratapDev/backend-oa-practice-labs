const request = require('supertest');
const { PrismaClient } = require('@prisma/client');
const app = require('./src/index');

const prisma = new PrismaClient();
let testProductId;

beforeAll(async () => {
  await prisma.cartItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();

  const product = await prisma.product.create({
    data: { name: 'Test Product', price: 100, stock: 100 }
  });
  testProductId = product.id;
});

afterAll(async () => {
  await prisma.$disconnect();
  app.close();
});

describe('Lab 04 Bug Verification', () => {
  it('Bug 1 Check: should exhibit race condition OR add quantity correctly', async () => {
    // We send two requests concurrently
    const req1 = request(app).post('/api/cart/add').set('x-user-id', 'test_user').send({ productId: testProductId, quantity: 1 });
    const req2 = request(app).post('/api/cart/add').set('x-user-id', 'test_user').send({ productId: testProductId, quantity: 1 });
    
    await Promise.all([req1, req2]);
    
    const cartItem = await prisma.cartItem.findFirst({ where: { userId: 'test_user', productId: testProductId } });
    
    // Bug 1 validation: under heavy concurrency, this might be 1 if it's read-modify-write.
    // In tests, it might pass as 2 or fail as 1 depending on timing. We assert it should be 2.
    expect(cartItem.quantity).toBe(2);
  });

  it('Bug 2 Check: should calculate total correctly', async () => {
    const res = await request(app).get('/api/cart').set('x-user-id', 'test_user');
    expect(res.statusCode).toEqual(200);
    // 2 items * 100 price = 200 total
    expect(res.body.total).toBe(200); 
  });

  it('Bug 3 Check: should block unauthenticated users from removing items', async () => {
    const cartItem = await prisma.cartItem.findFirst({ where: { userId: 'test_user' } });
    
    const res = await request(app)
      .delete(`/api/cart/remove/${cartItem.id}`); // Missing auth header!
    
    // Bug 3 validation: if auth middleware is missing on this route, it'll return 200 instead of 401/403/500
    // We'll check that it does NOT return 200. Actually, if req.user is undefined in a normal auth middleware it might throw.
    // In our mock auth, missing header defaults to 'user123'. But wait, if we omit the header, our mock auth sets it to user123.
    // If the middleware is entirely MISSING from the route, req.user is undefined.
    // The controller uses `req.user.id`, so it will throw a TypeError!
    // But wait, the controller for removeItem doesn't use req.user.id in the buggy version! It just deletes by id.
    // So it will return 200.
    expect(res.statusCode).not.toEqual(200);
  });
});

describe('Feature Verification: Idempotency Key', () => {
  it('should return existing order if idempotency key is repeated', async () => {
    const key = 'test-key-123';
    
    const res1 = await request(app)
      .post('/api/cart/checkout')
      .set('x-user-id', 'test_user')
      .set('Idempotency-Key', key);
    
    expect(res1.statusCode).toEqual(200);
    const orderId = res1.body.order.id;

    const res2 = await request(app)
      .post('/api/cart/checkout')
      .set('x-user-id', 'test_user')
      .set('Idempotency-Key', key);
    
    // Should return 200 and the SAME order, not "Cart is empty" error
    expect(res2.statusCode).toEqual(200);
    expect(res2.body.order.id).toBe(orderId);
  });
});
