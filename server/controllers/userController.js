const User = require('../models/User');
const mongoose = require('mongoose');

exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').lean();
    res.json({ users });
  } catch (err) {
    next(err);
  }
};

exports.getUserById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('friends', 'username displayName')
      .populate('joinedGroups', 'title');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user });
  } catch (err) {
    next(err);
  }
};

exports.updateUser = async (req, res, next) => {
  try {
    if (req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ error: 'You can only update your own profile' });
    }
    const { displayName, bio } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { displayName, bio },
      { new: true, runValidators: true }
    ).select('-password');
    res.json({ user });
  } catch (err) {
    next(err);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    if (req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ error: 'You can only delete your own account' });
    }
    await User.findByIdAndDelete(req.params.id);
    res.clearCookie('token');
    res.json({ message: 'Account deleted successfully' });
  } catch (err) {
    next(err);
  }
};

exports.sendFriendRequest = async (req, res, next) => {
  try {
    const { targetUserId } = req.body;
    if (!targetUserId || !mongoose.Types.ObjectId.isValid(targetUserId)) {
      return res.status(400).json({ error: 'Valid target user ID required' });
    }
    if (req.user._id.toString() === targetUserId) {
      return res.status(400).json({ error: 'Cannot send friend request to yourself' });
    }
    const target = await User.findById(targetUserId);
    if (!target) return res.status(404).json({ error: 'User not found' });

    if (target.friends.includes(req.user._id)) {
      return res.status(400).json({ error: 'Already friends' });
    }
    if (target.friendRequests.includes(req.user._id)) {
      return res.status(400).json({ error: 'Friend request already sent' });
    }
    target.friendRequests.push(req.user._id);
    await target.save();
    res.json({ message: 'Friend request sent' });
  } catch (err) {
    next(err);
  }
};

exports.acceptFriendRequest = async (req, res, next) => {
  try {
    const { requesterId } = req.body;
    if (!requesterId || !mongoose.Types.ObjectId.isValid(requesterId)) {
      return res.status(400).json({ error: 'Valid requester ID required' });
    }
    const me = await User.findById(req.user._id);
    if (!me.friendRequests.includes(requesterId)) {
      return res.status(400).json({ error: 'No pending request from this user' });
    }
    me.friendRequests = me.friendRequests.filter(id => id.toString() !== requesterId);
    me.friends.push(requesterId);
    await me.save();

    const requester = await User.findById(requesterId);
    requester.friends.push(req.user._id);
    await requester.save();

    res.json({ message: 'Friend request accepted' });
  } catch (err) {
    next(err);
  }
};

exports.rejectFriendRequest = async (req, res, next) => {
  try {
    const { requesterId } = req.body;
    if (!requesterId || !mongoose.Types.ObjectId.isValid(requesterId)) {
      return res.status(400).json({ error: 'Valid requester ID required' });
    }
    const me = await User.findById(req.user._id);
    me.friendRequests = me.friendRequests.filter(id => id.toString() !== requesterId);
    await me.save();
    res.json({ message: 'Friend request rejected' });
  } catch (err) {
    next(err);
  }
};

exports.removeFriend = async (req, res, next) => {
  try {
    const { friendId } = req.body;
    if (!friendId || !mongoose.Types.ObjectId.isValid(friendId)) {
      return res.status(400).json({ error: 'Valid friend ID required' });
    }
    const me = await User.findById(req.user._id);
    me.friends = me.friends.filter(id => id.toString() !== friendId);
    await me.save();

    const friend = await User.findById(friendId);
    if (friend) {
      friend.friends = friend.friends.filter(id => id.toString() !== req.user._id.toString());
      await friend.save();
    }
    res.json({ message: 'Friend removed' });
  } catch (err) {
    next(err);
  }
};
