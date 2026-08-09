# Solution

**Do not read this until you've attempted the lab!**

## Bug 1: Delete failure
**Root Cause:**
In `src/controllers/watchlistController.js`, inside `removeMovie`, the `filter` method is used on the movies array:
```javascript
watchlist.movies.filter(m => m.movieId.toString() !== movieId);
```
`Array.prototype.filter` returns a *new* array. It does not mutate the original array in place. Because the result is not assigned back to `watchlist.movies`, the DB update saves the unchanged original array.

**Fix:**
```javascript
watchlist.movies = watchlist.movies.filter(m => m.movieId.toString() !== movieId);
```

## Bug 2: Stale data returned on update
**Root Cause:**
In `markWatched`, `Watchlist.findOneAndUpdate` is used without the `{ new: true }` option. By default, Mongoose returns the document as it was *before* the update was applied.

**Fix:**
Pass `{ new: true }` as the third argument:
```javascript
const updatedWatchlist = await Watchlist.findOneAndUpdate(
  { userId: req.user.id, 'movies.movieId': movieId },
  { $set: { 'movies.$.watched': true } },
  { new: true }
);
```

## Feature Request: Rate Limiting
**Implementation approach:**
You can use a package like `express-rate-limit`.

1. `npm install express-rate-limit`
2. In `src/routes/watchlist.js`:
```javascript
const rateLimit = require('express-rate-limit');

const addMovieLimiter = rateLimit({
  windowMs: 2 * 60 * 1000, // 2 minutes
  max: 10,
  message: { error: 'Too many requests, please try again later.' },
  keyGenerator: (req) => req.user.id // Important: limit by user ID, not IP
});

router.post('/add', addMovieLimiter, watchlistController.addMovie);
```
