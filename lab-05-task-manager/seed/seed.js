require('dotenv').config();
const mongoose = require('mongoose');
const Task = require('../src/models/Task');
const connectDB = require('../src/config/db');

const seedData = async () => {
  await connectDB();
  
  await Task.deleteMany();

  await Task.insertMany([
    { userId: 'user123', title: 'Buy groceries', status: 'TODO', subtasks: [] },
    { userId: 'user123', title: 'Finish OA', status: 'IN_PROGRESS', subtasks: [] },
    { userId: 'otherUser', title: 'Secret Task', status: 'TODO', subtasks: [] }
  ]);

  console.log('Database seeded successfully');
  process.exit();
};

seedData();
