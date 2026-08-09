# Solution

**Do not read this until you've attempted the lab!**

## Bug 1: Read-modify-write lost updates
**Root Cause:**
In `likePost`, the code fetches the post, does `post.likes += 1`, and then saves it. Concurrent requests can read the same initial `likes` value, resulting in lost increments.

**Fix:**
Use MongoDB's atomic `$inc` operator.
```javascript
const post = await Post.findByIdAndUpdate(
  id,
  { $inc: { likes: 1 } },
  { new: true }
);
```

## Bug 2: Silent deletion failure
**Root Cause:**
In `deleteComment`, the array filter compares `c.authorId !== req.user.id`. `c.authorId` is an `ObjectId` and `req.user.id` is a `String`. Strict inequality (`!==`) between them will always evaluate to `true`. Thus, no comments are filtered out, and the array remains unchanged.

**Fix:**
Convert the ObjectId to a string before comparison.
```javascript
post.comments = post.comments.filter(c => 
  c._id.toString() !== commentId || c.authorId.toString() !== req.user.id
);
```

## Bug 3: Mutating shared cached object
**Root Cause:**
In `getRecentPosts`, `recentPostsCache` holds a reference to an array of objects. The code assigns `const postsToReturn = recentPostsCache;` and then deletes the `comments` property from each post in `postsToReturn`. Because it's a reference, it deletes the `comments` property from the actual cached objects. Subsequent requests get the mutated cache.

**Fix:**
Deep clone the cache before mutating it, or map over it to create new objects.
```javascript
const postsToReturn = recentPostsCache.map(p => {
  const postCopy = { ...p };
  delete postCopy.comments;
  return postCopy;
});
```

## Bug 4: Error handler ordering
**Root Cause:**
In `src/index.js`, the custom error handler `app.use((err, req, res, next) => {...})` is defined *before* the routes (`app.use('/api/posts', postRoutes)`). Express processes middleware in the order they are defined. If a route throws an error, it gets passed to the next error handler *after* it, bypassing any defined before it.

**Fix:**
Move the error handler definition to the very end of `index.js`, right before `app.listen`.
```javascript
app.use('/api/posts', postRoutes);

// Error handler MUST be after routes
app.use((err, req, res, next) => {
  console.error('Custom Error Handler:', err.stack);
  res.status(500).json({ error: 'Internal server error from custom handler' });
});
```

## Feature Request: RBAC
**Implementation:**
In `deleteComment`, modify the filter condition to respect the user's role.
```javascript
post.comments = post.comments.filter(c => {
  if (c._id.toString() !== commentId) return true; // Keep other comments
  
  if (req.user.role === 'ADMIN') return false; // Admin can delete any
  
  return c.authorId.toString() !== req.user.id; // User deletes their own
});
```
