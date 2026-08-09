const request = require('supertest');
const mongoose = require('mongoose');
const app = require('./src/index');
const Movie = require('./src/models/Movie');
const Watchlist = require('./src/models/Watchlist');

let testMovieId;

beforeAll(async () => {
  // Clear DB
  await Movie.deleteMany({});
  await Watchlist.deleteMany({});
  
  // Create a dummy movie
  const movie = await Movie.create({ title: 'Test Movie', director: 'Director', releaseYear: 2020 });
  testMovieId = movie._id.toString();
});

afterAll(async () => {
  await mongoose.connection.close();
  // Close the server created in index.js
  app.close();
});

describe('Lab 01 Bug Verification', () => {
  it('should successfully add a movie', async () => {
    const res = await request(app)
      .post('/api/watchlist/add')
      .set('x-user-id', 'test_user')
      .send({ movieId: testMovieId });
    
    expect(res.statusCode).toEqual(200);
    expect(res.body.message).toBe('Movie added successfully');
  });

  it('Bug 2 Check: should return the updated watched status', async () => {
    const res = await request(app)
      .patch(`/api/watchlist/${testMovieId}/watched`)
      .set('x-user-id', 'test_user');
    
    expect(res.statusCode).toEqual(200);
    // Find the movie in the returned watchlist array
    const movieInWatchlist = res.body.watchlist.movies.find(m => m.movieId.toString() === testMovieId || m.movieId === testMovieId);
    
    // Bug 2 validation: this will fail if the returned data is stale (watched = false)
    expect(movieInWatchlist.watched).toBe(true);
  });

  it('Bug 1 Check: should actually delete the movie from DB', async () => {
    // Delete movie
    const delRes = await request(app)
      .delete(`/api/watchlist/${testMovieId}`)
      .set('x-user-id', 'test_user');
    expect(delRes.statusCode).toEqual(200);

    // Fetch watchlist to confirm deletion
    const getRes = await request(app)
      .get('/api/watchlist')
      .set('x-user-id', 'test_user');
    
    // Bug 1 validation: this will fail if the movie is still there
    expect(getRes.body.movies.length).toBe(0);
  });
});

describe('Feature Verification: Rate Limiting', () => {
  it('should block requests after 10 attempts', async () => {
    let statusCodes = [];
    for (let i = 0; i < 12; i++) {
      const res = await request(app)
        .post('/api/watchlist/add')
        .set('x-user-id', 'rate_limit_user')
        .send({ movieId: testMovieId });
      statusCodes.push(res.statusCode);
    }
    
    // First 10 might be 200 or 400 (already exists), but 11th and 12th must be 429
    expect(statusCodes[10]).toBe(429);
    expect(statusCodes[11]).toBe(429);
  });
});
