const Watchlist = require('../models/Watchlist');
const Movie = require('../models/Movie');

exports.getWatchlist = async (req, res) => {
  try {
    let watchlist = await Watchlist.findOne({ userId: req.user.id }).populate('movies.movieId');
    if (!watchlist) {
      watchlist = await Watchlist.create({ userId: req.user.id, movies: [] });
    }
    res.json(watchlist);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.addMovie = async (req, res) => {
  try {
    const { movieId } = req.body;
    
    // Check if movie exists
    const movie = await Movie.findById(movieId);
    if (!movie) {
      return res.status(404).json({ error: 'Movie not found' });
    }

    let watchlist = await Watchlist.findOne({ userId: req.user.id });
    if (!watchlist) {
      watchlist = new Watchlist({ userId: req.user.id, movies: [] });
    }

    // Check if already in watchlist
    if (watchlist.movies.some(m => m.movieId.toString() === movieId)) {
      return res.status(400).json({ error: 'Movie already in watchlist' });
    }

    watchlist.movies.push({ movieId });
    await watchlist.save();
    
    res.json({ message: 'Movie added successfully', watchlist });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.removeMovie = async (req, res) => {
  try {
    const { movieId } = req.params;
    const watchlist = await Watchlist.findOne({ userId: req.user.id });
    
    if (!watchlist) {
      return res.status(404).json({ error: 'Watchlist not found' });
    }

    // BUG: filtering creates a new array but doesn't reassign it to watchlist.movies
    watchlist.movies.filter(m => m.movieId.toString() !== movieId);
    
    await watchlist.save();

    res.json({ message: 'Movie removed successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.markWatched = async (req, res) => {
  try {
    const { movieId } = req.params;
    
    // BUG: Missing { new: true }, so this returns the stale document
    const updatedWatchlist = await Watchlist.findOneAndUpdate(
      { userId: req.user.id, 'movies.movieId': movieId },
      { $set: { 'movies.$.watched': true } }
    );

    if (!updatedWatchlist) {
      return res.status(404).json({ error: 'Movie not found in watchlist' });
    }

    res.json({ message: 'Marked as watched', watchlist: updatedWatchlist });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};
