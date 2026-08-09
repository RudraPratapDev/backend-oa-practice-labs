const Book = require('../models/Book');
const Borrowing = require('../models/Borrowing');

exports.getBooks = async (req, res) => {
  try {
    const books = await Book.find({});
    res.json(books);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.borrowBook = async (req, res) => {
  try {
    const { bookId } = req.body;
    
    // Some basic check
    if (!bookId) return res.status(400).json({ error: 'Missing bookId' });

    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    if (book.availableCopies < 1) return res.status(400).json({ error: 'No copies available' });

    const borrowing = new Borrowing({
      userId: req.user.id,
      bookId,
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) // 14 days
    });

    await borrowing.save();
    
    book.availableCopies -= 1;
    // BUG 3: Missing await. If this save fails for some reason (e.g. version error), 
    // the API already returns success and the inventory is out of sync.
    book.save();

    res.json({ message: 'Book borrowed successfully', borrowing });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.returnBook = async (req, res) => {
  try {
    const { bookId } = req.params;
    
    const activeBorrowings = await Borrowing.find({ userId: req.user.id, returned: false });
    
    // BUG 1: Comparing ObjectId with String using strict equality.
    // This will always be undefined, causing a 404 even if the user borrowed it.
    const record = activeBorrowings.find(b => b.bookId === bookId);

    if (!record) {
      return res.status(404).json({ error: 'Active borrowing record not found for this book' });
    }

    record.returned = true;
    await record.save();

    const book = await Book.findById(bookId);
    book.availableCopies += 1;
    await book.save();

    res.json({ message: 'Book returned successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};
