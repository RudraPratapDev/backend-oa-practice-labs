const request = require('supertest');
const { PrismaClient } = require('@prisma/client');
const app = require('./src/index');

const prisma = new PrismaClient();
let expenseId;

beforeAll(async () => {
  await prisma.expense.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
  app.close();
});

describe('Lab 02 Bug Verification', () => {
  it('should successfully add an expense and persist immediately', async () => {
    // Bug 1 Verification: if the DB write is not awaited, sometimes it won't be in the DB immediately.
    // In tests, the race condition might be harder to trigger consistently, but we can check if it exists.
    const res = await request(app)
      .post('/api/expenses')
      .set('x-user-id', 'test_user')
      .send({ description: 'Test', amount: 10, category: 'Test' });
    
    expect(res.statusCode).toEqual(200);

    // Wait a tiny bit just in case, but ideally if bug 1 is fixed, it's there instantly.
    const expenses = await prisma.expense.findMany({ where: { userId: 'test_user' } });
    expect(expenses.length).toBeGreaterThan(0);
    expenseId = expenses[0].id;
  });

  it('Bug 2 Check: should return correct monthly totals', async () => {
    const d = new Date();
    // month is 1-indexed for the API
    const res = await request(app)
      .get(`/api/expenses/totals?month=${d.getMonth() + 1}&year=${d.getFullYear()}`)
      .set('x-user-id', 'test_user');
    
    expect(res.statusCode).toEqual(200);
    
    // Bug 2 validation: this will fail if the month logic is broken and returns 0
    expect(res.body.total).toBeGreaterThan(0);
  });
});

describe('Feature Verification: Soft Delete and Restore', () => {
  it('should soft delete an expense', async () => {
    const res = await request(app)
      .delete(`/api/expenses/${expenseId}`)
      .set('x-user-id', 'test_user');
    
    expect(res.statusCode).toEqual(200);

    const expense = await prisma.expense.findUnique({ where: { id: expenseId } });
    // If it was hard deleted, it will be null. If soft deleted, is_deleted is true.
    expect(expense).not.toBeNull();
    expect(expense.is_deleted).toBe(true);
  });

  it('should restore a soft deleted expense', async () => {
    const res = await request(app)
      .post(`/api/expenses/${expenseId}/restore`)
      .set('x-user-id', 'test_user');
    
    expect(res.statusCode).toEqual(200);

    const expense = await prisma.expense.findUnique({ where: { id: expenseId } });
    expect(expense.is_deleted).toBe(false);
  });
});
