# Solution

**Do not read this until you've attempted the lab!**

## Bug 1: Stale data on findOneAndUpdate
**Root Cause:**
In `bookTicket`, Mongoose's `findOneAndUpdate` is used to push a ticket to the array. By default, `findOneAndUpdate` returns the document *as it was before the update was applied*.

**Fix:**
Pass `{ new: true }` as the third argument to `findOneAndUpdate`.
```javascript
const updatedEvent = await Event.findOneAndUpdate(
  { _id: id },
  { $push: { tickets: { userId: req.user.id } } },
  { new: true }
);
```

## Bug 2: Race condition checking capacity
**Root Cause:**
In `bookTicket`, the code fetches the event, filters the tickets array in memory to count valid tickets, and then decides if there's capacity. Concurrent requests can read the same valid ticket count and both proceed to `findOneAndUpdate`, exceeding capacity.

**Fix:**
Instead of checking in memory, use a conditional update in Mongoose, or use a transaction. Conditional update approach:
```javascript
// We can't easily check array length in a simple query without aggregation in older Mongo,
// but we can maintain a `soldTickets` counter and increment it, or use $expr.
// Easier fix using a counter field: add `soldTickets: { type: Number, default: 0 }` to schema.
// If sticking to the array:
const updatedEvent = await Event.findOneAndUpdate(
  { 
    _id: id,
    $expr: { $lt: [{ $size: { $filter: { input: "$tickets", as: "t", cond: { $eq: ["$$t.status", "VALID"] } } } }, "$capacity"] }
  },
  { $push: { tickets: { userId: req.user.id } } },
  { new: true }
);
if (!updatedEvent) return res.status(400).json({ error: 'Event is sold out' });
```
Alternatively, keeping a `soldTickets` counter is standard practice to avoid expensive `$expr` array size checks.

## Bug 3: Unawaited forEach array iteration
**Root Cause:**
In `cancelBulkTickets`, the array `ticketIds.forEach` is used with an `async` callback. `forEach` does not wait for Promises to resolve. The API returns `res.json` immediately while the `await event.save()` calls are still running concurrently, leading to MongoDB `VersionError` (ParallelSaveError) because they are saving the same document simultaneously.

**Fix:**
Use `for...of` or `Promise.all` with `map`. Since we're modifying the same parent document, `for...of` with a single `save` at the end is best.
```javascript
for (const ticketId of ticketIds) {
  const ticket = event.tickets.id(ticketId);
  if (ticket && ticket.userId === req.user.id) {
    ticket.status = 'CANCELLED';
  }
}
await event.save();
```

## Feature Request: Soft Delete Event
**Implementation:**
1. In `src/routes/events.js`, add the delete route:
```javascript
router.delete('/:id', auth, eventController.deleteEvent);
```
2. In `eventController.js`, add `deleteEvent`:
```javascript
exports.deleteEvent = async (req, res) => {
  if (req.headers['x-user-role'] !== 'ADMIN') return res.status(403).json({ error: 'Forbidden' });
  await Event.findByIdAndUpdate(req.params.id, { isDeleted: true });
  res.json({ message: 'Event deleted' });
};
```
3. Update `getEvents`:
```javascript
const events = await Event.find({ isDeleted: false });
```
