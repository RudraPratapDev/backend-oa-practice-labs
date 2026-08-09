require('dotenv').config();
const mongoose = require('mongoose');
const Book = require('../src/models/Book');
const Borrowing = require('../src/models/Borrowing');
const connectDB = require('../src/config/db');

const seedData = async () => {
  await connectDB();
  
  await Book.deleteMany();
  await Borrowing.deleteMany();

  await Book.insertMany([
    { title: 'Clean Code', author: 'Robert C. Martin', totalCopies: 5, availableCopies: 5 },
    { title: 'The Pragmatic Programmer', author: 'Andrew Hunt', totalCopies: 3, availableCopies: 3 },
    { title: 'Design Patterns', author: 'Erich Gamma', totalCopies: 2, availableCopies: 2 }
  ]);

  console.log('Database seeded successfully');
  process.exit();
};

seedData();
