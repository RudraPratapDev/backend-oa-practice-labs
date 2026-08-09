const Event = require('../models/Event');

exports.getEvents = async (req, res) => {
  try {
    // Basic search/filtering for the feature request later
    const events = await Event.find();
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.bookTicket = async (req, res) => {
  try {
    const { id } = req.params;

    const event = await Event.findById(id);
    if (!event) return res.status(404).json({ error: 'Event not found' });

    // BUG 2: Race condition checking capacity.
    // Multiple concurrent requests can pass this check if event is near capacity.
    const validTickets = event.tickets.filter(t => t.status === 'VALID').length;
    if (validTickets >= event.capacity) {
      return res.status(400).json({ error: 'Event is sold out' });
    }

    // BUG 1: Missing { new: true } means this returns the OLD event object.
    // The user will not see their newly added ticket in the response!
    const updatedEvent = await Event.findOneAndUpdate(
      { _id: id },
      { $push: { tickets: { userId: req.user.id } } }
    );

    res.json({ message: 'Ticket booked successfully', event: updatedEvent });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.cancelBulkTickets = async (req, res) => {
  try {
    const { id } = req.params;
    const { ticketIds } = req.body; // Array of ticket object IDs

    const event = await Event.findById(id);
    if (!event) return res.status(404).json({ error: 'Event not found' });

    // BUG 3: Unawaited forEach with async operations.
    // The loop initiates saves but doesn't wait for them, res.json fires immediately.
    // The DB operations might fail silently or cause race conditions.
    ticketIds.forEach(async (ticketId) => {
      const ticket = event.tickets.id(ticketId);
      if (ticket && ticket.userId === req.user.id) {
        ticket.status = 'CANCELLED';
        await event.save(); 
      }
    });

    res.json({ message: 'Tickets cancelled successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};
