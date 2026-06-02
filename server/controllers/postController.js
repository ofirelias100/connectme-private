const Post = require('../models/Post');
const Group = require('../models/Group');
const mongoose = require('mongoose');

exports.createPost = async (req, res, next) => {
  try {
    const { content, targetGroup } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ error: 'Post content is required' });
    }
    if (targetGroup) {
      if (!mongoose.Types.ObjectId.isValid(targetGroup)) {
        return res.status(400).json({ error: 'Invalid group ID' });
      }
      const group = await Group.findById(targetGroup);
      if (!group) return res.status(404).json({ error: 'Group not found' });
      if (!group.members.includes(req.user._id)) {
        return res.status(403).json({ error: 'You must be a member to post in this group' });
      }
    }

    // Handle uploaded media
    let mediaFilename = null;
    let mediaType = null;
    if (req.file) {
      mediaFilename = req.file.filename;
      mediaType = req.file.mimetype.startsWith('video/') ? 'video' : 'image';
    }

    const post = await Post.create({
      author: req.user._id,
      content: content.trim(),
      targetGroup: targetGroup || null,
      mediaFilename,
      mediaType
    });
    await post.populate('author', 'username displayName');
    res.status(201).json({ post });
  } catch (err) {
    next(err);
  }
};

exports.getAllPosts = async (req, res, next) => {
  try {
    const posts = await Post.find()
      .populate('author', 'username displayName')
      .populate('targetGroup', 'title')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ posts });
  } catch (err) {
    next(err);
  }
};

exports.getPostById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid post ID' });
    }
    const post = await Post.findById(req.params.id)
      .populate('author', 'username displayName')
      .populate('targetGroup', 'title');
    if (!post) return res.status(404).json({ error: 'Post not found' });
    res.json({ post });
  } catch (err) {
    next(err);
  }
};

exports.updatePost = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid post ID' });
    }
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });

    // Check: author or group admin can update
    const isAuthor = post.author.toString() === req.user._id.toString();
    let isGroupAdmin = false;
    if (post.targetGroup) {
      const group = await Group.findById(post.targetGroup);
      if (group && group.admin.toString() === req.user._id.toString()) {
        isGroupAdmin = true;
      }
    }
    if (!isAuthor && !isGroupAdmin) {
      return res.status(403).json({ error: 'Not authorized to update this post' });
    }

    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ error: 'Post content is required' });
    }
    post.content = content.trim();
    await post.save();
    await post.populate('author', 'username displayName');
    res.json({ post });
  } catch (err) {
    next(err);
  }
};

exports.deletePost = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid post ID' });
    }
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const isAuthor = post.author.toString() === req.user._id.toString();
    let isGroupAdmin = false;
    if (post.targetGroup) {
      const group = await Group.findById(post.targetGroup);
      if (group && group.admin.toString() === req.user._id.toString()) {
        isGroupAdmin = true;
      }
    }
    if (!isAuthor && !isGroupAdmin) {
      return res.status(403).json({ error: 'Not authorized to delete this post' });
    }

    await Post.findByIdAndDelete(req.params.id);
    res.json({ message: 'Post deleted successfully' });
  } catch (err) {
    next(err);
  }
};

exports.getGroupPosts = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.groupId)) {
      return res.status(400).json({ error: 'Invalid group ID' });
    }
    const posts = await Post.find({ targetGroup: req.params.groupId })
      .populate('author', 'username displayName')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ posts });
  } catch (err) {
    next(err);
  }
};

exports.getUserPosts = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.userId)) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }
    const posts = await Post.find({ author: req.params.userId, targetGroup: null })
      .populate('author', 'username displayName')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ posts });
  } catch (err) {
    next(err);
  }
};

exports.searchPosts = async (req, res, next) => {
  try {
    const { authorId, startDate, endDate, keyword } = req.query;
    const filter = {};

    if (authorId && mongoose.Types.ObjectId.isValid(authorId)) {
      filter.author = authorId;
    }
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }
    if (keyword) {
      filter.content = { $regex: keyword, $options: 'i' };
    }

    const posts = await Post.find(filter)
      .populate('author', 'username displayName')
      .populate('targetGroup', 'title')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ posts });
  } catch (err) {
    next(err);
  }
};

exports.getPostAnalytics = async (req, res, next) => {
  try {
    const monthlyPosts = await Post.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const groupSizes = await Group.aggregate([
      {
        $project: {
          title: 1,
          memberCount: { $size: '$members' }
        }
      },
      { $sort: { memberCount: -1 } }
    ]);

    res.json({ monthlyPosts, groupSizes });
  } catch (err) {
    next(err);
  }
};
