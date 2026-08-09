const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  await prisma.follow.deleteMany();
  await prisma.post.deleteMany();
  await prisma.user.deleteMany();

  await prisma.user.createMany({
    data: [
      { id: 'user1', username: 'alice' },
      { id: 'user2', username: 'bob' },
      { id: 'user3', username: 'charlie' }
    ]
  });

  const posts = [];
  for(let i = 0; i < 20; i++) {
    posts.push({ authorId: 'user1', content: `Post ${i} from Alice` });
  }
  await prisma.post.createMany({ data: posts });

  console.log('Database seeded successfully');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
