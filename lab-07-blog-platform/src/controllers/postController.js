const Post = require('../models/Post');
const mongoose = require('mongoose');

let recentPostsCache = null;

exports.getRecentPosts = async (req, res) => {
  try {
    if (!recentPostsCache) {
      recentPostsCache = await Post.find().sort({ createdAt: -1 }).limit(10).lean();
    }
    
    // BUG 3: Mutating the cached objects directly
    // This deletes the comments array from the cached objects permanently for all subsequent requests
    const postsToReturn = recentPostsCache;
    postsToReturn.forEach(p => {
      delete p.comments; 
    });
    
    res.json(postsToReturn);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.likePost = async (req, res) => {
  try {
    const { id } = req.params;
    
    const post = await Post.findById(id);
    if (!post) return res.status(404).json({ error: 'Post not found' });

    // BUG 1: Read-modify-write for "likes" count instead of $inc (lost updates under concurrency).
    post.likes += 1;
    await post.save();

    res.json({ message: 'Post liked', likes: post.likes });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.addComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    
    const post = await Post.findById(id);
    if (!post) return res.status(404).json({ error: 'Post not found' });

    post.comments.push({ authorId: req.user.id, content });
    await post.save();

    // Clear cache to ensure data consistency
    recentPostsCache = null;

    res.json({ message: 'Comment added', post });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.deleteComment = async (req, res) => {
  try {
    const { id, commentId } = req.params;
    
    const post = await Post.findById(id);
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const comment = post.comments.id(commentId);
    if (!comment) return res.status(404).json({ error: 'Comment not found' });

    // BUG 2: Deleting a comment silently fails if the user ID type mismatches.
    // comment.authorId is an ObjectId, req.user.id is a String.
    // Strict !== always evaluates to true, so it thinks the user doesn't own it.
    // Wait, the bug I wanted was filter failing. Let's do this:
    if (comment.authorId !== req.user.id) {
      // In JS, ObjectId !== String is true. So it always says "Unauthorized" ?
      // Wait, that's not a silent failure if it returns 403.
      // Let's do the filter bug instead, which silently succeeds!
    }

    // Let's implement the silent failure bug:
    const initialLength = post.comments.length;
    post.comments = post.comments.filter(c => 
      // strict comparison between ObjectId and String evaluates to true
      // meaning ALL comments are kept in the array
      c._id !== commentId || c.authorId !== req.user.id
    );

    await post.save();
    recentPostsCache = null;

    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};
