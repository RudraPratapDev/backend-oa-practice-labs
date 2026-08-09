const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.getMenu = async (req, res) => {
  try {
    const menu = await prisma.menuItem.findMany();
    res.json(menu);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.addToCart = async (req, res) => {
  try {
    const { menuItemId, quantity } = req.body;
    await prisma.cartItem.create({
      data: { userId: req.user.id, menuItemId, quantity }
    });
    res.json({ message: 'Added to cart' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.checkout = async (req, res) => {
  try {
    const { paymentAmount } = req.body;

    const cartItems = await prisma.cartItem.findMany({
      where: { userId: req.user.id },
      include: { menuItem: true }
    });

    if (cartItems.length === 0) return res.status(400).json({ error: 'Cart is empty' });

    const calculatedTotal = cartItems.reduce((acc, item) => acc + (item.menuItem.price * item.quantity), 0);

    // BUG 3: Float precision issue. e.g. 0.1 + 0.2 !== 0.3
    if (paymentAmount !== calculatedTotal) {
      return res.status(400).json({ 
        error: `Payment amount (${paymentAmount}) must exactly match the total (${calculatedTotal})` 
      });
    }

    const order = await prisma.order.create({
      data: {
        userId: req.user.id,
        totalPrice: calculatedTotal
      }
    });

    // BUG 1: Missing Promise.all. The loop executes async operations but doesn't await them collectively.
    // The endpoint will return 200 immediately, but the cart items might not be deleted yet.
    cartItems.map(async (item) => {
      await prisma.cartItem.delete({ where: { id: item.id } });
    });

    res.json({ message: 'Order placed successfully', order });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // e.g. "PREPARING"

    const order = await prisma.order.findUnique({ where: { id: parseInt(id) } });
    if (!order) return res.status(404).json({ error: 'Order not found' });

    // BUG 2: Read-modify-write status. Concurrent updates could both bypass this check.
    // E.g. two chefs click "Accept Order" simultaneously, both see PENDING.
    if (order.status !== 'PENDING' && status === 'PREPARING') {
      return res.status(400).json({ error: 'Order is already being processed' });
    }

    const updatedOrder = await prisma.order.update({
      where: { id: parseInt(id) },
      data: { status }
    });

    res.json({ message: 'Order status updated', order: updatedOrder });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};
