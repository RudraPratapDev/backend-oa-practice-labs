require('dotenv').config();
const mongoose = require('mongoose');
const Movie = require('../src/models/Movie');
const Watchlist = require('../src/models/Watchlist');

const connectDB = require('../src/config/db');

const seedData = async () => {
  await connectDB();
  
  await Movie.deleteMany();
  await Watchlist.deleteMany();

  const movies = await Movie.insertMany([
    { title: 'Inception', director: 'Christopher Nolan', releaseYear: 2010, genre: 'Sci-Fi' },
    { title: 'The Matrix', director: 'The Wachowskis', releaseYear: 1999, genre: 'Sci-Fi' },
    { title: 'Interstellar', director: 'Christopher Nolan', releaseYear: 2014, genre: 'Sci-Fi' }
  ]);

  console.log('Database seeded successfully');
  process.exit();
};

seedData();
