const request = require('supertest');
const { PrismaClient } = require('@prisma/client');
const app = require('./src/index');

const prisma = new PrismaClient();

beforeAll(async () => {
  await prisma.follow.deleteMany();
  await prisma.post.deleteMany();
  await prisma.user.deleteMany();

  await prisma.user.createMany({
    data: [
      { id: 'test_user1', username: 'tu1' },
      { id: 'test_user2', username: 'tu2' }
    ]
  });

  const posts = [];
  for(let i = 1; i <= 15; i++) {
    posts.push({ authorId: 'test_user2', content: `Post ${i}` });
  }
  await prisma.post.createMany({ data: posts });
});

afterAll(async () => {
  await prisma.$disconnect();
  app.close();
});

describe('Lab 10 Bug Verification', () => {
  it('Bug 1 Check: should return the first page of posts correctly', async () => {
    const res = await request(app).get('/api/posts?page=1&limit=10');
    expect(res.statusCode).toBe(200);
    // There are 15 posts total. Bug 1 skips 10, returning only 5.
    // If fixed, it should return 10.
    expect(res.body.length).toBe(10);
  });

  it('Bug 2 Check: should prevent duplicate follows', async () => {
    // First follow
    await request(app).post('/api/follow').set('x-user-id', 'test_user1').send({ userIdToFollow: 'test_user2' });
    
    // Second follow attempt
    const res = await request(app).post('/api/follow').set('x-user-id', 'test_user1').send({ userIdToFollow: 'test_user2' });
    
    // Bug 2 validation: if bug exists, it will return 200 (duplicate record created).
    // If fixed, it should return 400 or 500 (unique constraint violation).
    expect(res.statusCode).not.toEqual(200);
  });
});
