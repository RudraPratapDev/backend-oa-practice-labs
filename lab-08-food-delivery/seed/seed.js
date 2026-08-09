const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  await prisma.cartItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.menuItem.deleteMany();

  await prisma.menuItem.createMany({
    data: [
      { name: 'Burger', price: 5.10 },
      { name: 'Fries', price: 2.20 },
      { name: 'Soda', price: 1.50 }
    ]
  });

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
