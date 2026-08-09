require('dotenv').config();
const mongoose = require('mongoose');
const Event = require('../src/models/Event');
const connectDB = require('../src/config/db');

const seedData = async () => {
  await connectDB();
  
  await Event.deleteMany();

  await Event.create({
    name: 'Tech Conference 2024',
    date: new Date('2024-10-15'),
    capacity: 200,
    tickets: []
  });

  console.log('Database seeded successfully');
  process.exit();
};

seedData();
