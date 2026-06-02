const Message = require('../models/Message');
const User = require('../models/User');
const mongoose = require('mongoose');

exports.getConversation = async (req, res, next) => {
  try {
    const { friendId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(friendId)) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }
    const messages = await Message.find({
      $or: [
        { sender: req.user._id, receiver: friendId },
        { sender: friendId, receiver: req.user._id }
      ]
    })
      .populate('sender', 'username displayName')
      .sort({ createdAt: 1 })
      .lean();
    res.json({ messages });
  } catch (err) {
    next(err);
  }
};

exports.sendMessage = async (req, res, next) => {
  try {
    const { receiverId, content } = req.body;
    if (!receiverId || !mongoose.Types.ObjectId.isValid(receiverId)) {
      return res.status(400).json({ error: 'Valid receiver ID required' });
    }
    if (!content || !content.trim()) {
      return res.status(400).json({ error: 'Message content required' });
    }
    const me = await User.findById(req.user._id);
    if (!me.friends.includes(receiverId)) {
      return res.status(403).json({ error: 'You can only message friends' });
    }
    const message = await Message.create({
      sender: req.user._id,
      receiver: receiverId,
      content: content.trim()
    });
    await message.populate('sender', 'username displayName');
    res.status(201).json({ message });
  } catch (err) {
    next(err);
  }
};
