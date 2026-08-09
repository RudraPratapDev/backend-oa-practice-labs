# Solution

**Do not read this until you've attempted the lab!**

## Bug 1: Race condition on date-range availability check
**Root Cause:**
In `src/controllers/bookingController.js`, `bookRoom` first checks if there is an overlapping booking. If not, it creates a new booking. Under concurrent load, multiple requests can pass the check simultaneously before any of them create a booking.

**Fix:**
Since PostgreSQL handles transactions, you can wrap the check and the insert in a serializable transaction.
```javascript
const booking = await prisma.$transaction(async (tx) => {
  const overlapping = await tx.booking.findFirst({
    where: {
      roomId,
      status: 'CONFIRMED',
      checkIn: { lt: checkOutDate },
      checkOut: { gt: checkInDate }
    }
  });

  if (overlapping) {
    throw new Error('Room is not available for these dates');
  }

  return tx.booking.create({
    data: { userId: req.user.id, roomId, checkIn: checkInDate, checkOut: checkOutDate, totalPrice }
  });
});
```

## Bug 2: Off-by-one error in total price
**Root Cause:**
The code calculates the number of nights using:
```javascript
const nights = Math.floor((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24)) + 1;
```
Standard hotel billing counts the number of nights. If you check in on the 1st and out on the 2nd, that is 1 night. The `+ 1` incorrectly makes it 2.

**Fix:**
Remove the `+ 1`.
```javascript
const nights = Math.floor((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
```

## Bug 3: Loose comparison on date overlaps
**Root Cause:**
The overlap check uses `lte` (less than or equal) and `gte` (greater than or equal).
```javascript
checkIn: { lte: checkOutDate },
checkOut: { gte: checkInDate }
```
This means if an existing booking checks out exactly when the new booking checks in, it is considered an overlap. This blocks back-to-back bookings.

**Fix:**
Use strict inequalities (`lt` and `gt`):
```javascript
checkIn: { lt: checkOutDate },
checkOut: { gt: checkInDate }
```

## Feature Request: Search Available Rooms
**Implementation:**
In `bookingController.js`:
```javascript
exports.searchRooms = async (req, res) => {
  try {
    const { checkIn, checkOut, type } = req.query;
    
    if (!checkIn || !checkOut) return res.status(400).json({ error: 'Missing dates' });

    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);

    // Find rooms that do NOT have overlapping bookings
    const rooms = await prisma.room.findMany({
      where: {
        roomType: type ? { contains: type, mode: 'insensitive' } : undefined,
        bookings: {
          none: {
            status: 'CONFIRMED',
            checkIn: { lt: checkOutDate },
            checkOut: { gt: checkInDate }
          }
        }
      }
    });

    res.json(rooms);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};
```
Add to `src/routes/bookings.js`:
```javascript
router.get('/search', bookingController.searchRooms);
```
