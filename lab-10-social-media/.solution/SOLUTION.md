# Solution

**Do not read this until you've attempted the lab!**

## Bug 1: Pagination off-by-one
**Root Cause:**
In `getPosts`, the `skip` value is calculated as `page * limit`. If `page=1` and `limit=10`, `skip` is 10. This skips the first 10 posts.

**Fix:**
Calculate `skip` using `(page - 1) * limit`.
```javascript
const skip = (page - 1) * limit;
```

## Bug 2: Duplicate followers
**Root Cause:**
There is no unique constraint on the combination of `followerId` and `followingId` in the Prisma schema, and the code doesn't check if the relationship already exists before inserting.

**Fix:**
1. Update `prisma/schema.prisma` to add a unique constraint to the `Follow` model:
```prisma
model Follow {
  // ...
  @@unique([followerId, followingId])
}
```
2. Run `npx prisma db push`.
3. In `socialController.js`, handle the unique constraint violation or check beforehand:
```javascript
const existing = await prisma.follow.findUnique({
  where: {
    followerId_followingId: {
      followerId: req.user.id,
      followingId: userIdToFollow
    }
  }
});
if (existing) return res.status(400).json({ error: 'Already following' });
```

## Bug 3: OOM Follower Count
**Root Cause:**
In `getFollowerCount`, the code uses `include: { followers: true }`. This fetches the entire `Follow` record for every single follower into memory, and then evaluates `.length`. For users with 100k+ followers, this consumes massive amounts of RAM and crashes Node.js.

**Fix:**
Use Prisma's `count` aggregation.
```javascript
const count = await prisma.follow.count({
  where: { followingId: id }
});
res.json({ userId: id, followerCount: count });
```

## Feature Request: User Feed
**Implementation:**
1. In `socialController.js`, create `getFeed`:
```javascript
exports.getFeed = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Get IDs of users the current user follows
    const follows = await prisma.follow.findMany({
      where: { followerId: req.user.id },
      select: { followingId: true }
    });
    const followingIds = follows.map(f => f.followingId);

    const posts = await prisma.post.findMany({
      where: { authorId: { in: followingIds } },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { author: true }
    });

    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};
```
2. Add the route in `src/routes/social.js`:
```javascript
router.get('/feed', auth, socialController.getFeed);
```
