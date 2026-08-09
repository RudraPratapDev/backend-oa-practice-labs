## Project: Hotel Room Booking System

This is a backend service for a hotel where users can view available rooms, book a room, and cancel their bookings.

## Setup Instructions
1. Ensure the PostgreSQL databases are running (via `docker-compose up -d` in the root workspace).
2. Install dependencies: `npm install`
3. Push schema to DB: `npx prisma db push`
4. Seed the database: `npm run seed`
5. Start the server: `npm start`

## API Reference
Base URL: `http://localhost:3006`
Authentication: All routes (except GET /api/bookings/rooms) require a `x-user-id` header (defaults to `user123`).

- **GET /api/bookings/rooms**
  - Fetches all rooms in the hotel.
- **POST /api/bookings/book**
  - Body: `{ "roomId": 1, "checkIn": "2024-12-01", "checkOut": "2024-12-05" }`
  - Books a room for the given dates.
- **POST /api/bookings/cancel/:id**
  - Cancels a booking by its ID.

## Known Issues

The QA team has reported the following bugs when testing the API:

1. **Bug 1:** "When two users try to book the exact same room for the same dates at the exact same millisecond, the API allows both bookings to go through! This leads to double-booking a room."
2. **Bug 2:** "The total price calculation is overcharging guests by one night. If I book a room from the 1st to the 2nd (which should be 1 night), it charges me for 2 nights."
3. **Bug 3:** "If User A books a room from the 1st to the 5th, and User B tries to book the same room from the 5th to the 10th, User B gets rejected! But hotel check-out is in the morning and check-in is in the afternoon, so back-to-back bookings on the 5th should be allowed."

Your task is to find the root cause of these silent bugs and fix them.

## Feature Request

**Search Available Rooms:**
Create a new endpoint: `GET /api/bookings/search`
- Accepts query parameters: `checkIn`, `checkOut`, and optionally `type` (partial match for roomType, e.g. "Del").
- Should return all rooms that do NOT have overlapping CONFIRMED bookings for the given date range.
- If `type` is provided, filter the results to only include rooms where the `roomType` contains the search string (case-insensitive).

## Constraints / Time-box
Suggested time limit: 60 minutes for debugging and feature implementation.
You can run `npm test` to verify your fixes and feature implementation.
