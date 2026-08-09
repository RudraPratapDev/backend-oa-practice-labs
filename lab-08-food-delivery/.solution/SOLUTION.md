# Solution

**Do not read this until you've attempted the lab!**

## Bug 1: Unawaited mapped Promises
**Root Cause:**
In `checkout`, the code uses `Array.prototype.map` with an `async` function to delete cart items:
```javascript
cartItems.map(async (item) => {
  await prisma.cartItem.delete({ where: { id: item.id } });
});
res.json(...)
```
`map` returns an array of Promises, but the code doesn't wait for them using `Promise.all`. The execution continues immediately, returning the HTTP response before the database operations finish. This leads to a race condition in automated tests or subsequent API calls.

**Fix:**
Wrap the map in `Promise.all`, or use `deleteMany` (which is much better):
```javascript
await Promise.all(cartItems.map(async (item) => {
  await prisma.cartItem.delete({ where: { id: item.id } });
}));
// OR (Better)
await prisma.cartItem.deleteMany({ where: { userId: req.user.id } });
```

## Bug 2: Read-modify-write status race condition
**Root Cause:**
The code fetches the order, checks if the status is PENDING, and then updates it. Two concurrent requests can both read `PENDING` and then both execute the update.

**Fix:**
Include the current expected status in the update `where` clause (optimistic locking), or use a database transaction if supported. With Prisma, it's safer to use the `where` clause if you had a unique identifier, but Prisma requires the `where` clause to only use unique fields. So you can use a transaction or a raw query, or Prisma's `updateMany` which allows filtering by non-unique fields:
```javascript
const updated = await prisma.order.updateMany({
  where: { id: parseInt(id), status: 'PENDING' },
  data: { status }
});
if (updated.count === 0) {
  return res.status(400).json({ error: 'Order is already being processed or not found' });
}
```

## Bug 3: Float precision equality
**Root Cause:**
JavaScript uses IEEE 754 floating-point numbers. `5.10 + 2.20` equals `7.300000000000001`. A strict equality check `!==` with `7.30` will fail.

**Fix:**
Format the total to a fixed precision before comparing, or work in cents (integers).
```javascript
const calculatedTotal = cartItems.reduce((acc, item) => acc + (item.menuItem.price * item.quantity), 0);
// Option A: Round to 2 decimals
const roundedTotal = Math.round(calculatedTotal * 100) / 100;
if (paymentAmount !== roundedTotal) { ... }
```

## Feature Request: Webhook Event
**Implementation:**
1. Create `src/utils/webhook.js`:
```javascript
exports.sendWebhook = (orderId, status) => {
  // Fire and forget, don't return a promise or if you do, don't await it in the controller
  setTimeout(() => {
    console.log(`[WEBHOOK] Order ${orderId} changed status to ${status}`);
  }, 1000);
};
```
2. In `orderController.js`, import it and call it without `await`:
```javascript
const { sendWebhook } = require('../utils/webhook');
// inside updateOrderStatus, after successfully updating:
sendWebhook(id, status);
```
