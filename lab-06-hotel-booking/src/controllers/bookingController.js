const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.getRooms = async (req, res) => {
  try {
    const rooms = await prisma.room.findMany();
    res.json(rooms);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.bookRoom = async (req, res) => {
  try {
    const { roomId, checkIn, checkOut } = req.body;
    
    if (!roomId || !checkIn || !checkOut) {
      return res.status(400).json({ error: 'Missing fields' });
    }

    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    
    if (checkInDate >= checkOutDate) {
      return res.status(400).json({ error: 'Invalid dates' });
    }

    const room = await prisma.room.findUnique({ where: { id: roomId } });
    if (!room) return res.status(404).json({ error: 'Room not found' });

    // BUG 3: Loose comparison (lte/gte instead of lt/gt) incorrectly blocks back-to-back bookings
    const overlappingBooking = await prisma.booking.findFirst({
      where: {
        roomId,
        status: 'CONFIRMED',
        checkIn: { lte: checkOutDate },
        checkOut: { gte: checkInDate }
      }
    });

    if (overlappingBooking) {
      return res.status(400).json({ error: 'Room is not available for these dates' });
    }

    // BUG 2: Off-by-one error in total price calculation (adds 1 to nights)
    const nights = Math.floor((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24)) + 1;
    const totalPrice = nights * room.price;

    // BUG 1: Race condition. A concurrent request could have reached this point at the same time.
    // There is no transaction or unique constraint preventing double booking here.
    const booking = await prisma.booking.create({
      data: {
        userId: req.user.id,
        roomId,
        checkIn: checkInDate,
        checkOut: checkOutDate,
        totalPrice
      }
    });

    res.json({ message: 'Booking successful', booking });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.cancelBooking = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const booking = await prisma.booking.findUnique({ where: { id } });
    
    if (!booking || booking.userId !== req.user.id) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    await prisma.booking.update({
      where: { id },
      data: { status: 'CANCELLED' }
    });

    res.json({ message: 'Booking cancelled' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};
