const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.getPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    
    // BUG 1: Pagination off-by-one. It skips the first `limit` items if page=1.
    const skip = page * limit;

    const posts = await prisma.post.findMany({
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

exports.followUser = async (req, res) => {
  try {
    const { userIdToFollow } = req.body;
    
    if (req.user.id === userIdToFollow) {
      return res.status(400).json({ error: 'Cannot follow yourself' });
    }

    const userToFollow = await prisma.user.findUnique({ where: { id: userIdToFollow } });
    if (!userToFollow) return res.status(404).json({ error: 'User not found' });

    // BUG 2: No check if the user is already followed.
    // Because there is no unique constraint in DB, this will create duplicate follow records.
    const follow = await prisma.follow.create({
      data: {
        followerId: req.user.id,
        followingId: userIdToFollow
      }
    });

    res.json({ message: 'Successfully followed user', follow });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getFollowerCount = async (req, res) => {
  try {
    const { id } = req.params;
    
    // BUG 3: Fetching all follower objects just to get the count.
    // Extremely inefficient for users with many followers, leads to OOM and slow queries.
    const user = await prisma.user.findUnique({
      where: { id },
      include: { followers: true }
    });

    if (!user) return res.status(404).json({ error: 'User not found' });

    const count = user.followers.length;
    res.json({ userId: id, followerCount: count });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};
