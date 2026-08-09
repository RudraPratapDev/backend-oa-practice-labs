# Solution

**Do not read this until you've attempted the lab!**

## Bug 1: Non-atomic quantity update
**Root Cause:**
In `src/controllers/cartController.js`, `addToCart` reads the current cart item, and then updates it using `quantity: cartItem.quantity + quantity`. Under concurrency, two requests might read the same initial quantity and both update it to `initial + 1`, losing one increment.

**Fix:**
Use Prisma's atomic `increment` operation:
```javascript
await prisma.cartItem.update({
  where: { id: cartItem.id },
  data: { quantity: { increment: quantity } }
});
```

## Bug 2: Cart total calculation ignores quantity
**Root Cause:**
In `getCart`, the `reduce` function calculates the total by simply adding `item.product.price` to the accumulator. It fails to multiply the price by `item.quantity`.

**Fix:**
```javascript
const total = cartItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
```

## Bug 3: Missing auth middleware
**Root Cause:**
In `src/routes/cart.js`, the `DELETE /remove/:id` route is defined without the `auth` middleware:
```javascript
router.delete('/remove/:id', cartController.removeItem);
```
Additionally, `cartController.removeItem` doesn't verify if the `userId` on the cart item matches `req.user.id`.

**Fix:**
1. Add `auth` to the route:
```javascript
router.delete('/remove/:id', auth, cartController.removeItem);
```
2. Verify ownership in the controller:
```javascript
if (cartItem.userId !== req.user.id) return res.status(403).json({ error: 'Unauthorized' });
```

## Feature Request: Idempotency Key
**Implementation:**
In `checkout`:
```javascript
exports.checkout = async (req, res) => {
  try {
    const idempotencyKey = req.headers['idempotency-key'];

    if (idempotencyKey) {
      const existingOrder = await prisma.order.findUnique({ where: { idempotencyKey } });
      if (existingOrder) {
        return res.json({ message: 'Checkout successful (idempotent)', order: existingOrder });
      }
    }

    const cartItems = await prisma.cartItem.findMany({
      where: { userId: req.user.id },
      include: { product: true }
    });

    if (cartItems.length === 0) return res.status(400).json({ error: 'Cart is empty' });

    const totalAmount = cartItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);

    const order = await prisma.order.create({
      data: {
        userId: req.user.id,
        totalAmount,
        idempotencyKey
      }
    });

    await prisma.cartItem.deleteMany({ where: { userId: req.user.id } });

    res.json({ message: 'Checkout successful', order });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};
```
