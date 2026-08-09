## Project: Movie Watchlist App

This is a backend service for users to manage their movie watchlists. They can add movies, remove movies, and mark movies as watched.

## Setup Instructions
1. Ensure MongoDB is running on your machine on port 27017, or start it via docker-compose from the root workspace: `docker-compose up -d mongodb`
2. Install dependencies: `npm install`
3. Seed the database: `npm run seed`
4. Start the server: `npm start`

## API Reference
Base URL: `http://localhost:3001`
Authentication: All routes require a `x-user-id` header (defaults to `user123` if omitted for testing).

- **GET /api/watchlist**
  - Fetches the current user's watchlist.
- **POST /api/watchlist/add**
  - Body: `{ "movieId": "<Movie ObjectId>" }`
  - Adds a movie to the watchlist.
- **DELETE /api/watchlist/:movieId**
  - Removes a movie from the watchlist.
- **PATCH /api/watchlist/:movieId/watched**
  - Marks a movie as watched in the watchlist.

## Known Issues

The QA team has reported the following bugs when testing the API:

1. **Bug 1:** "When I call `DELETE /api/watchlist/:movieId`, the response says 'Movie removed successfully'. However, if I call `GET /api/watchlist` again, the movie is still there! The deletion isn't sticking."
2. **Bug 2:** "When I call `PATCH /api/watchlist/:movieId/watched`, the API successfully updates the status. However, the JSON response immediately returned by the API still shows `"watched": false`. I have to call `GET /api/watchlist` again to see the updated value."

Your task is to find the root cause of these silent bugs and fix them. The API should not crash, but the bugs must be resolved.

## Feature Request

**Add Rate Limiting:**
Users are adding movies too quickly and spamming the DB. Add rate limiting to the `POST /api/watchlist/add` endpoint so that a single user can add at most **10 movies within a 2-minute window**.
Exceeding this limit should return a `429 Too Many Requests` status code with a clear JSON error message.

## Constraints / Time-box
Suggested time limit: 45 minutes for debugging and feature implementation.
Note: You can run `npm test` to verify if the bugs are fixed and the feature is implemented.
