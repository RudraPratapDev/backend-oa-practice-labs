const mongoose = require('mongoose');

const borrowingSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  bookId: { type: mongoose.Schema.Types.ObjectId, ref: 'Book' },
  borrowDate: { type: Date, default: Date.now },
  dueDate: Date,
  returned: { type: Boolean, default: false }
});

module.exports = mongoose.model('Borrowing', borrowingSchema);
