# Solution

**Do not read this until you've attempted the lab!**

## Bug 1: Type mismatch in array find
**Root Cause:**
In `src/controllers/libraryController.js`, inside `returnBook`, the code finds the correct borrowing record using:
```javascript
const record = activeBorrowings.find(b => b.bookId === bookId);
```
However, Mongoose stores `bookId` as an `ObjectId`, while `req.params.bookId` is a `String`. Strict equality `===` between an Object and a String evaluates to false.

**Fix:**
Convert the ObjectId to a string before comparing, or use `==`.
```javascript
const record = activeBorrowings.find(b => b.bookId.toString() === bookId);
```

## Bug 2: Middleware Ordering
**Root Cause:**
In `src/routes/library.js`, the validation middleware is passed *after* the controller:
```javascript
router.post('/borrow', libraryController.borrowBook, validateBorrow);
```
Express executes middleware sequentially. Because `borrowBook` ends the request-response cycle (by sending `res.json`), `validateBorrow` is never reached.

**Fix:**
Reorder the arguments so validation runs first:
```javascript
router.post('/borrow', validateBorrow, libraryController.borrowBook);
```

## Bug 3: Missing await on document save
**Root Cause:**
In `borrowBook`, the inventory update is executed synchronously:
```javascript
book.availableCopies -= 1;
book.save(); // Missing await
res.json({ message: 'Book borrowed successfully', borrowing });
```
If `book.save()` fails or is delayed, the API has already returned a success response, leading to data inconsistencies.

**Fix:**
Add `await` before `book.save()`:
```javascript
book.availableCopies -= 1;
await book.save();
```

## Feature Request: Pagination and Filtering
**Implementation:**
Modify `getBooks` in `src/controllers/libraryController.js`:
```javascript
exports.getBooks = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    const query = {};
    if (req.query.author) {
      query.author = req.query.author;
    }

    const books = await Book.find(query).skip(skip).limit(limit);
    res.json(books);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};
```
