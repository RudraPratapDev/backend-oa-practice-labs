## Project: Food Delivery Cart + Orders

This is a backend service for a food delivery platform. Users can view the menu, add items to their cart, checkout to create an order, and the kitchen can update the status of the order.

## Setup Instructions
1. Ensure the PostgreSQL databases are running (via `docker-compose up -d` in the root workspace).
2. Install dependencies: `npm install`
3. Push schema to DB: `npx prisma db push`
4. Seed the database: `npm run seed`
5. Start the server: `npm start`

## API Reference
Base URL: `http://localhost:3008`
Authentication: Routes require a `x-user-id` header (except GET menu).

- **GET /api/orders/menu**
  - Fetches all available menu items.
- **POST /api/orders/cart**
  - Body: `{ "menuItemId": 1, "quantity": 2 }`
  - Adds an item to the cart.
- **POST /api/orders/checkout**
  - Body: `{ "paymentAmount": 7.30 }`
  - Creates an order from the cart items and deletes them from the cart. Requires the exact payment amount to match the total cart value.
- **PATCH /api/orders/:id/status**
  - Body: `{ "status": "PREPARING" }`
  - Updates the order status.

## Known Issues

The QA team has reported the following bugs when testing the API:

1. **Bug 1:** "When I call the checkout endpoint, it returns success instantly. However, if I write a test that immediately fetches my cart right after the checkout response arrives, my cart items are still there for a split second! This is causing our automated tests to fail randomly."
2. **Bug 2:** "Sometimes, two different kitchen staff members click 'Accept Order' on the exact same pending order at the exact same time. The API lets both of them succeed and returns success to both! It should return an error to the second person saying the order is already accepted."
3. **Bug 3:** "Users are complaining they can't checkout. If they order a Burger ($5.10) and Fries ($2.20), they send a `paymentAmount` of `7.30`, but the API rejects it saying 'Payment amount (7.3) must exactly match the total (7.300000000000001)'!"

Your task is to find the root cause of these silent bugs and fix them.

## Feature Request

**Order Webhook Event:**
We need to notify an external service when an order's status changes.
- In `src/utils/webhook.js` (you will need to create this), implement a function `sendWebhook(orderId, newStatus)` that mocks an HTTP POST to an external URL (you can just use a `console.log` or a `setTimeout` to simulate the network request).
- Call this function whenever an order status is updated successfully in the `PATCH` endpoint.
- Do NOT block the API response waiting for the webhook to finish. The API should return immediately, and the webhook should run in the background.

## Constraints / Time-box
Suggested time limit: 60 minutes for debugging and feature implementation.
You can run `npm test` to verify your fixes and feature implementation.
