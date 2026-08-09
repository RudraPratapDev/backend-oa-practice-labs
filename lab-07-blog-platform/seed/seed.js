require('dotenv').config();
const mongoose = require('mongoose');
const Post = require('../src/models/Post');
const connectDB = require('../src/config/db');

const seedData = async () => {
  await connectDB();
  
  await Post.deleteMany();

  const post = await Post.create({
    title: 'Welcome to the Blog',
    content: 'This is the first post on our new platform!',
    likes: 0,
    comments: [
      {
        authorId: new mongoose.Types.ObjectId('60d5ec49f1b2c8b1f8e4e1a1'), // dummy ObjectId
        content: 'First comment!'
      }
    ]
  });

  console.log('Database seeded successfully');
  process.exit();
};

seedData();
