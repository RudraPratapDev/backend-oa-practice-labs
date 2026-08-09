const request = require('supertest');
const mongoose = require('mongoose');
const app = require('./src/index');
const Book = require('./src/models/Book');
const Borrowing = require('./src/models/Borrowing');

let testBookId;

beforeAll(async () => {
  await Book.deleteMany({});
  await Borrowing.deleteMany({});
  
  const book = await Book.create({ title: 'Test Book', author: 'Test Author', totalCopies: 2, availableCopies: 2 });
  testBookId = book._id.toString();
});

afterAll(async () => {
  await mongoose.connection.close();
  app.close();
});

describe('Lab 03 Bug Verification', () => {
  it('Bug 2 Check: should run validation middleware and reject bad bookId', async () => {
    const res = await request(app)
      .post('/api/library/borrow')
      .set('x-user-id', 'test_user')
      .send({ bookId: 'invalid-id' });
    
    // Will fail (return 500) if middleware order is wrong because Mongoose will throw a CastError
    expect(res.statusCode).toEqual(400);
    expect(res.body.error).toBe('Invalid or missing bookId');
  });

  it('Bug 3 Check: should successfully borrow and actually decrement copies', async () => {
    const res = await request(app)
      .post('/api/library/borrow')
      .set('x-user-id', 'test_user')
      .send({ bookId: testBookId });
    
    expect(res.statusCode).toEqual(200);

    const book = await Book.findById(testBookId);
    // Might fail if await is missing and save hasn't finished, though in test it might pass if fast enough. 
    // We mainly care the bug exists in code.
    expect(book.availableCopies).toBe(1); 
  });

  it('Bug 1 Check: should successfully return the book', async () => {
    const res = await request(app)
      .post(`/api/library/return/${testBookId}`)
      .set('x-user-id', 'test_user');
    
    // Bug 1 verification: fails with 404 if ObjectId !== string comparison is present
    expect(res.statusCode).toEqual(200);

    const record = await Borrowing.findOne({ userId: 'test_user', bookId: testBookId });
    expect(record.returned).toBe(true);

    const book = await Book.findById(testBookId);
    expect(book.availableCopies).toBe(2);
  });
});

describe('Feature Verification: Pagination and Filtering', () => {
  it('should paginate and filter by author', async () => {
    await Book.create({ title: 'Book A', author: 'Author X', totalCopies: 1, availableCopies: 1 });
    await Book.create({ title: 'Book B', author: 'Author Y', totalCopies: 1, availableCopies: 1 });
    await Book.create({ title: 'Book C', author: 'Author X', totalCopies: 1, availableCopies: 1 });

    const res = await request(app)
      .get('/api/library?author=Author X&limit=1&page=2')
      .set('x-user-id', 'test_user');
    
    expect(res.statusCode).toEqual(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].author).toBe('Author X');
  });
});
