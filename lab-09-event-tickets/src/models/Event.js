const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  purchasedAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['VALID', 'CANCELLED'], default: 'VALID' }
});

const eventSchema = new mongoose.Schema({
  name: String,
  date: Date,
  capacity: Number,
  tickets: [ticketSchema],
  isDeleted: { type: Boolean, default: false } // for the soft-delete feature
});

module.exports = mongoose.model('Event', eventSchema);
