## Project: Blog Platform

This is a backend service for a blog platform. Users can view recent posts, like posts, and add/delete comments.

## Setup Instructions
1. Ensure MongoDB is running.
2. Install dependencies: `npm install`
3. Seed the database: `npm run seed`
4. Start the server: `npm start`

## API Reference
Base URL: `http://localhost:3007`
Authentication: All mutative routes require a `x-user-id` header.

- **GET /api/posts/recent**
  - Fetches the 10 most recent posts (cached for performance). Comments are excluded from this payload to save bandwidth.
- **POST /api/posts/:id/like**
  - Increments the like count for a post.
- **POST /api/posts/:id/comments**
  - Body: `{ "content": "Great post!" }`
  - Adds a comment to the post.
- **DELETE /api/posts/:id/comments/:commentId**
  - Deletes a comment. Only the author of the comment should be able to delete it.

## Known Issues

The QA team has reported the following bugs when testing the API:

1. **Bug 1:** "When two users click 'like' on a post at the exact same time, the like count only goes up by 1 instead of 2. We are losing likes under heavy traffic."
2. **Bug 2:** "When I call `DELETE /api/posts/:id/comments/:commentId`, the API returns `200 OK Comment deleted successfully`. However, if I fetch the post again, the comment is still there! The deletion silently fails."
3. **Bug 3:** "The `GET /api/posts/recent` endpoint is acting crazy. The very first time I call it after a server restart, it works perfectly. But any subsequent calls return the posts WITHOUT their `comments` array! If I add a new comment (which clears the cache), the next `GET` call works once, but then breaks again."
4. **Bug 4:** "If any of the routes throw an error (e.g. invalid MongoDB ObjectId format), the custom error handler returning `{"error": "Internal server error from custom handler"}` is completely ignored, and the server either crashes or returns an HTML stack trace. The custom error handler seems to be skipped."

Your task is to find the root cause of these silent bugs and fix them.

## Feature Request

**Role-Based Access Control (RBAC) for Comments:**
Currently, users can only delete their own comments (once you fix Bug 2). We want to introduce an "Admin" role.
- Assume the user's role is provided in the `x-user-role` header (either `USER` or `ADMIN`).
- Update the `DELETE` comment endpoint so that if the user's role is `ADMIN`, they are allowed to delete *any* comment, regardless of who authored it.
- Regular users (`USER`) should still only be able to delete their own comments.

## Constraints / Time-box
Suggested time limit: 60 minutes for debugging and feature implementation.
You can run `npm test` to verify your fixes and feature implementation.
