## Project: E-Commerce Shopping Cart

This is a backend service for an e-commerce platform. Users can add items to their cart, view their cart, remove items, and checkout to create an order.

## Setup Instructions
1. Ensure the PostgreSQL databases are running (via `docker-compose up -d` in the root workspace).
2. Install dependencies: `npm install`
3. Push schema to DB: `npx prisma db push`
4. Seed the database: `npm run seed`
5. Start the server: `npm start`

## API Reference
Base URL: `http://localhost:3004`
Authentication: The API uses a simple `x-user-id` header for authentication.

- **GET /api/cart**
  - Fetches the user's cart items and calculates the total.
- **POST /api/cart/add**
  - Body: `{ "productId": 1, "quantity": 2 }`
  - Adds a product to the cart or increments the quantity if it already exists.
- **DELETE /api/cart/remove/:id**
  - Removes a cart item by its ID.
- **POST /api/cart/checkout**
  - Creates an order from the cart and clears the cart.

## Known Issues

The QA team has reported the following bugs when testing the API:

1. **Bug 1:** "When two concurrent requests try to add the same product to the cart at the exact same time (e.g., clicking 'Add' really fast), the quantity sometimes doesn't reflect both clicks. One of the increments is lost."
2. **Bug 2:** "The total calculated by `GET /api/cart` is wrong. If I add 3 laptops (price 999.99), the total returns 999.99 instead of 2999.97. It seems to just sum the unit prices and ignore the quantities."
3. **Bug 3:** "A malicious user found a way to delete items from *other people's* carts by guessing the cart item ID and calling the `DELETE /api/cart/remove/:id` endpoint without passing the `x-user-id` header. The endpoint doesn't seem to care who you are."

Your task is to find the root cause of these silent bugs and fix them.

## Feature Request

**Idempotency for Checkout:**
Sometimes the frontend retries a checkout request if the network drops, leading to duplicate orders being created.
Add idempotency key support to the `POST /api/cart/checkout` endpoint.
- Clients can optionally send an `Idempotency-Key` header.
- If an order has already been created with that key, the API should return the *existing* order instead of creating a new one or throwing an error.

## Constraints / Time-box
Suggested time limit: 60 minutes for debugging and feature implementation.
You can run `npm test` to verify your fixes and feature implementation.
