## Project: Library Book Borrowing System

This is a backend service for a library where users can list available books, borrow them, and return them.

## Setup Instructions
1. Ensure MongoDB is running (e.g. `docker-compose up -d mongodb` in the root workspace).
2. Install dependencies: `npm install`
3. Seed the database: `npm run seed`
4. Start the server: `npm start`

## API Reference
Base URL: `http://localhost:3003`
Authentication: All routes require a `x-user-id` header (defaults to `user123`).

- **GET /api/library**
  - Lists all books.
- **POST /api/library/borrow**
  - Body: `{ "bookId": "<Book ObjectId>" }`
  - Borrows a book.
- **POST /api/library/return/:bookId**
  - Returns a borrowed book.

## Known Issues

The QA team has reported the following bugs when testing the API:

1. **Bug 1:** "When I try to return a book that I definitely borrowed, the API returns a `404 Active borrowing record not found`. It seems impossible to return books."
2. **Bug 2:** "There is a validation rule that is supposed to reject invalid or missing `bookId`s during borrowing. However, I can send empty requests or garbage `bookId`s and the API just throws a 500 server error instead of the proper 400 validation error. The validation doesn't seem to be running."
3. **Bug 3:** "When under heavy load or if the database is slightly slow, borrowing a book succeeds (returns 200), but the `availableCopies` count of the book does not go down. It's like the update gets lost, leading to negative inventory eventually."

Your task is to find the root cause of these silent bugs and fix them.

## Feature Request

**Pagination and Filtering:**
The `GET /api/library` endpoint currently returns all books. 
Modify it to support:
- `page` and `limit` query parameters for pagination (default page=1, limit=10).
- `author` query parameter to filter books by a specific author (exact match is fine).

## Constraints / Time-box
Suggested time limit: 45 minutes.
You can run `npm test` to verify your fixes and feature implementation.
