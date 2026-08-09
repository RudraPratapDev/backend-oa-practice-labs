const mongoose = require('mongoose');

const watchlistSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  movies: [{
    movieId: { type: mongoose.Schema.Types.ObjectId, ref: 'Movie' },
    addedAt: { type: Date, default: Date.now },
    watched: { type: Boolean, default: false }
  }]
});

module.exports = mongoose.model('Watchlist', watchlistSchema);
