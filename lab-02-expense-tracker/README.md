## Project: Personal Expense Tracker

This is a backend service for users to track their personal expenses. Users can add expenses, update them, delete them, and view their monthly totals.

## Setup Instructions
1. Ensure the PostgreSQL databases are running (via `docker-compose up -d` in the root workspace).
2. Install dependencies: `npm install`
3. Push schema to DB: `npx prisma db push`
4. Seed the database: `npm run seed`
5. Start the server: `npm start`

## API Reference
Base URL: `http://localhost:3002`
Authentication: All routes require a `x-user-id` header (defaults to `user123` if omitted).

- **GET /api/expenses**
  - Fetches all active expenses for the user.
- **POST /api/expenses**
  - Body: `{ "description": "Coffee", "amount": 4.50, "category": "Food" }`
  - Adds a new expense.
- **PUT /api/expenses/:id**
  - Body: `{ "description": "Coffee", "amount": 5.00, "category": "Food" }`
  - Updates an existing expense.
- **GET /api/expenses/totals?month=1&year=2024**
  - Calculates the total expenses for the given month (1-12) and year.
- **DELETE /api/expenses/:id**
  - Deletes an expense.

## Known Issues

The QA team has reported the following bugs when testing the API:

1. **Bug 1:** "When I call `POST /api/expenses`, I immediately get a success message, but sometimes if the server crashes right after, the expense isn't actually in the database. It seems like the API is responding before it actually finishes saving to the DB."
2. **Bug 2:** "When I call `GET /api/expenses/totals?month=1&year=2024`, it always returns a total of `0`, even though I know I have expenses in January. It seems like the month filtering logic is broken."

Your task is to find the root cause of these silent bugs and fix them.

## Feature Request

**Soft Delete and Restore:**
Currently, `DELETE /api/expenses/:id` permanently deletes the record from the database. 
Change this behavior to perform a "soft delete" (set `is_deleted` to `true`). 
Then, implement a new endpoint:
- **POST /api/expenses/:id/restore**
  - Restores a soft-deleted expense (sets `is_deleted` to `false`).

## Constraints / Time-box
Suggested time limit: 45 minutes for debugging and feature implementation.
You can run `npm test` to verify your fixes and feature implementation.
