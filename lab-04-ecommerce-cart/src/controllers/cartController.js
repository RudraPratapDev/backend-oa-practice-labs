const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.getCart = async (req, res) => {
  try {
    const cartItems = await prisma.cartItem.findMany({
      where: { userId: req.user.id },
      include: { product: true }
    });

    // BUG 2: Total calculation doesn't multiply by quantity
    const total = cartItems.reduce((acc, item) => acc + item.product.price, 0);

    res.json({ items: cartItems, total });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    
    if (!productId || !quantity) return res.status(400).json({ error: 'Missing fields' });

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    if (product.stock < quantity) return res.status(400).json({ error: 'Not enough stock' });

    const cartItem = await prisma.cartItem.findFirst({
      where: { userId: req.user.id, productId }
    });

    if (cartItem) {
      // BUG 1: Read-modify-write race condition
      await prisma.cartItem.update({
        where: { id: cartItem.id },
        data: { quantity: cartItem.quantity + quantity }
      });
    } else {
      await prisma.cartItem.create({
        data: { userId: req.user.id, productId, quantity }
      });
    }

    res.json({ message: 'Added to cart' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.removeItem = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const cartItem = await prisma.cartItem.findUnique({ where: { id } });
    
    // Note: Bug 3 allows anyone to delete any cart item if auth is missing and userId check is absent or bypassed.
    // If auth is missing, req.user will be undefined. Let's make it fail if it crashes, but we want a SILENT bug.
    // We will check if cartItem.userId !== (req.user?.id || req.body.userId) or just let it pass.
    if (!cartItem) {
      return res.status(404).json({ error: 'Item not found' });
    }

    await prisma.cartItem.delete({ where: { id } });
    res.json({ message: 'Removed from cart' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.checkout = async (req, res) => {
  try {
    const cartItems = await prisma.cartItem.findMany({
      where: { userId: req.user.id },
      include: { product: true }
    });

    if (cartItems.length === 0) return res.status(400).json({ error: 'Cart is empty' });

    // Calculate correctly here for checkout to show discrepancy
    const totalAmount = cartItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);

    const order = await prisma.order.create({
      data: {
        userId: req.user.id,
        totalAmount
      }
    });

    // Clear cart
    await prisma.cartItem.deleteMany({ where: { userId: req.user.id } });

    res.json({ message: 'Checkout successful', order });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};
