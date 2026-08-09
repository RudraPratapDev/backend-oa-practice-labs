const request = require('supertest');
const { PrismaClient } = require('@prisma/client');
const app = require('./src/index');

const prisma = new PrismaClient();
let burgerId;
let friesId;

beforeAll(async () => {
  await prisma.cartItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.menuItem.deleteMany();

  const burger = await prisma.menuItem.create({ data: { name: 'Burger', price: 5.10 } });
  const fries = await prisma.menuItem.create({ data: { name: 'Fries', price: 2.20 } });
  
  burgerId = burger.id;
  friesId = fries.id;
});

afterAll(async () => {
  await prisma.$disconnect();
  app.close();
});

describe('Lab 08 Bug Verification', () => {
  it('Bug 3 Check: should accept valid float payments', async () => {
    // Add to cart
    await request(app).post('/api/orders/cart').set('x-user-id', 'test_user').send({ menuItemId: burgerId, quantity: 1 });
    await request(app).post('/api/orders/cart').set('x-user-id', 'test_user').send({ menuItemId: friesId, quantity: 1 });
    
    // Total is exactly 7.30
    const res = await request(app).post('/api/orders/checkout').set('x-user-id', 'test_user').send({ paymentAmount: 7.30 });
    
    // Bug 3 validation: If float precision bug is present, this will fail with 400
    // because 5.10 + 2.20 = 7.300000000000001 in JS
    expect(res.statusCode).not.toEqual(400); 
    expect(res.statusCode).toEqual(200); 
  });

  it('Bug 1 Check: should delete cart items immediately', async () => {
    // We assume the previous test succeeded (if fixed), or we just add a new item
    await request(app).post('/api/orders/cart').set('x-user-id', 'test_user2').send({ menuItemId: burgerId, quantity: 1 });
    
    await request(app).post('/api/orders/checkout').set('x-user-id', 'test_user2').send({ paymentAmount: 5.10 });
    
    // Immediately fetch from DB. 
    // Bug 1 validation: without Promise.all, this might still return 1 item briefly.
    const cartItems = await prisma.cartItem.findMany({ where: { userId: 'test_user2' } });
    expect(cartItems.length).toBe(0);
  });

  it('Bug 2 Check: should prevent race condition on status update', async () => {
    // Create an order
    const order = await prisma.order.create({ data: { userId: 'test_user3', totalPrice: 5.10 } });
    
    // Concurrently accept it twice
    const req1 = request(app).patch(`/api/orders/${order.id}/status`).set('x-user-id', 'chef1').send({ status: 'PREPARING' });
    const req2 = request(app).patch(`/api/orders/${order.id}/status`).set('x-user-id', 'chef2').send({ status: 'PREPARING' });
    
    const [res1, res2] = await Promise.all([req1, req2]);
    
    // Bug 2 validation: One of them should fail with 400. If bug exists, both might be 200.
    const successCount = [res1.statusCode, res2.statusCode].filter(c => c === 200).length;
    expect(successCount).toBe(1);
  });
});
