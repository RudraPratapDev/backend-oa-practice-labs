const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // Clear existing
  await prisma.expense.deleteMany();

  // Seed expenses
  await prisma.expense.createMany({
    data: [
      { userId: 'user123', description: 'Groceries', amount: 50.25, category: 'Food' },
      { userId: 'user123', description: 'Internet', amount: 80.00, category: 'Utilities' },
      { userId: 'user123', description: 'Rent', amount: 1200.00, category: 'Housing' }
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
