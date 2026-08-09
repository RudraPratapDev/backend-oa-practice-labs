## Project: Social Media Follow & Likes

This is a backend service for a social media platform. Users can fetch posts, follow other users, and view how many followers a user has.

## Setup Instructions
1. Ensure the PostgreSQL databases are running (via `docker-compose up -d` in the root workspace).
2. Install dependencies: `npm install`
3. Push schema to DB: `npx prisma db push`
4. Seed the database: `npm run seed`
5. Start the server: `npm start`

## API Reference
Base URL: `http://localhost:3010`
Authentication: The `POST /api/follow` route requires a `x-user-id` header.

- **GET /api/posts**
  - Fetches all posts, paginated. Query params: `page` (default 1), `limit` (default 10).
- **POST /api/follow**
  - Body: `{ "userIdToFollow": "user2" }`
  - Follows a user.
- **GET /api/users/:id/followers/count**
  - Fetches the total number of followers a specific user has.

## Known Issues

The QA team has reported the following bugs when testing the API:

1. **Bug 1:** "The pagination on `/api/posts` is skipping posts! When I request `page=1`, I expect to see the first 10 posts. But I see posts 11-20 instead. The first 10 posts are completely inaccessible."
2. **Bug 2:** "Users can follow the same person multiple times! If I call `POST /api/follow` 5 times with the same user ID, it creates 5 separate follow records in the database, artificially inflating their follower count."
3. **Bug 3:** "The `/api/users/:id/followers/count` endpoint is extremely slow and crashes the server with an Out-of-Memory error when querying an influencer with 100,000 followers. The database query it's running seems incredibly inefficient."

Your task is to find the root cause of these silent bugs and fix them.

## Feature Request

**User Feed:**
Currently, `GET /api/posts` returns posts from *everyone*. We want to create a personalized feed.
1. Create a new endpoint: `GET /api/feed` (requires authentication).
2. It should return posts authored ONLY by the users that the authenticated user is currently following.
3. It must be paginated just like the `/api/posts` endpoint (and ensure you don't copy Bug 1 into the new endpoint!).

## Constraints / Time-box
Suggested time limit: 60 minutes for debugging and feature implementation.
You can run `npm test` to verify your fixes and feature implementation.
