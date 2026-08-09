## Project: Event Ticket Booking

This is a backend service for booking tickets to events. Users can view events, book tickets, and cancel tickets in bulk.

## Setup Instructions
1. Ensure MongoDB is running.
2. Install dependencies: `npm install`
3. Seed the database: `npm run seed`
4. Start the server: `npm start`

## API Reference
Base URL: `http://localhost:3009`
Authentication: Booking and canceling routes require a `x-user-id` header.

- **GET /api/events**
  - Fetches all events.
- **POST /api/events/:id/book**
  - Books a ticket for the event for the authenticated user.
- **POST /api/events/:id/cancel-bulk**
  - Body: `{ "ticketIds": ["60d5ec...", "60d5ed..."] }`
  - Cancels multiple tickets at once for the authenticated user.

## Known Issues

The QA team has reported the following bugs when testing the API:

1. **Bug 1:** "When I book a ticket using `POST /api/events/:id/book`, the API returns a success message and shows me the event data. However, the event data returned in the response does NOT include my newly booked ticket! If I call `GET /api/events` afterwards, it shows up, but the immediate response is stale."
2. **Bug 2:** "When an event is almost full (e.g. 199/200 seats taken), and two users try to book a ticket at the exact same time, they both succeed! The event capacity ends up at 201/200. The capacity check seems to have a race condition."
3. **Bug 3:** "When a user calls `POST /api/events/:id/cancel-bulk` to cancel their tickets, the API returns `200 OK` instantly. But sometimes only a few of the tickets actually get marked as CANCELLED in the database, or they overwrite each other and the DB gets into a weird state."

Your task is to find the root cause of these silent bugs and fix them.

## Feature Request

**Soft Delete Event:**
We want to be able to soft-delete events so they don't appear in searches, rather than hard-deleting them from the database.
1. Add a `DELETE /api/events/:id` endpoint that sets `isDeleted: true` on the event. (Admin only - assume anyone passing `x-user-role: ADMIN` can do this).
2. Update the `GET /api/events` endpoint so it only returns events where `isDeleted` is `false`.

## Constraints / Time-box
Suggested time limit: 50 minutes for debugging and feature implementation.
You can run `npm test` to verify your fixes and feature implementation.
