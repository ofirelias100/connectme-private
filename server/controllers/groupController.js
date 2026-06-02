const Group = require('../models/Group');
const User = require('../models/User');
const Post = require('../models/Post');
const mongoose = require('mongoose');

exports.createGroup = async (req, res, next) => {
  try {
    const { title, description, isPrivate } = req.body;
    if (!title || !description) {
      return res.status(400).json({ error: 'Title and description are required' });
    }
    const group = await Group.create({
      title,
      description,
      admin: req.user._id,
      members: [req.user._id],
      isPrivate: isPrivate || false
    });
    await User.findByIdAndUpdate(req.user._id, { $push: { joinedGroups: group._id } });
    res.status(201).json({ group });
  } catch (err) {
    next(err);
  }
};

exports.getAllGroups = async (req, res, next) => {
  try {
    const groups = await Group.find()
      .populate('admin', 'username displayName')
      .populate('members', 'username displayName')
      .lean();
    res.json({ groups });
  } catch (err) {
    next(err);
  }
};

exports.getGroupById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid group ID' });
    }
    const group = await Group.findById(req.params.id)
      .populate('admin', 'username displayName')
      .populate('members', 'username displayName')
      .populate('pendingRequests', 'username displayName');
    if (!group) return res.status(404).json({ error: 'Group not found' });
    res.json({ group });
  } catch (err) {
    next(err);
  }
};

exports.updateGroup = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid group ID' });
    }
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ error: 'Group not found' });
    if (group.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Only the group admin can update this group' });
    }
    const { title, description, isPrivate } = req.body;
    if (title) group.title = title;
    if (description) group.description = description;
    if (typeof isPrivate === 'boolean') group.isPrivate = isPrivate;
    await group.save();
    res.json({ group });
  } catch (err) {
    next(err);
  }
};

exports.deleteGroup = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid group ID' });
    }
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ error: 'Group not found' });
    if (group.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Only the group admin can delete this group' });
    }
    await User.updateMany(
      { joinedGroups: group._id },
      { $pull: { joinedGroups: group._id } }
    );
    await Post.deleteMany({ targetGroup: group._id });
    await Group.findByIdAndDelete(req.params.id);
    res.json({ message: 'Group deleted successfully' });
  } catch (err) {
    next(err);
  }
};

exports.joinGroup = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid group ID' });
    }
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ error: 'Group not found' });
    if (group.members.includes(req.user._id)) {
      return res.status(400).json({ error: 'Already a member' });
    }
    if (group.isPrivate) {
      if (group.pendingRequests.includes(req.user._id)) {
        return res.status(400).json({ error: 'Join request already pending' });
      }
      group.pendingRequests.push(req.user._id);
      await group.save();
      return res.json({ message: 'Join request sent to group admin' });
    }
    group.members.push(req.user._id);
    await group.save();
    await User.findByIdAndUpdate(req.user._id, { $push: { joinedGroups: group._id } });
    res.json({ message: 'Joined group successfully', group });
  } catch (err) {
    next(err);
  }
};

exports.leaveGroup = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid group ID' });
    }
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ error: 'Group not found' });
    if (group.admin.toString() === req.user._id.toString()) {
      return res.status(400).json({ error: 'Admin cannot leave. Delete the group or transfer ownership.' });
    }
    group.members = group.members.filter(m => m.toString() !== req.user._id.toString());
    await group.save();
    await User.findByIdAndUpdate(req.user._id, { $pull: { joinedGroups: group._id } });
    res.json({ message: 'Left group successfully' });
  } catch (err) {
    next(err);
  }
};

exports.handleJoinRequest = async (req, res, next) => {
  try {
    const { userId, action } = req.body;
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ error: 'Valid user ID required' });
    }
    if (!['accept', 'reject'].includes(action)) {
      return res.status(400).json({ error: 'Action must be accept or reject' });
    }
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ error: 'Group not found' });
    if (group.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Only group admin can handle requests' });
    }
    if (!group.pendingRequests.includes(userId)) {
      return res.status(400).json({ error: 'No pending request from this user' });
    }
    group.pendingRequests = group.pendingRequests.filter(id => id.toString() !== userId);
    if (action === 'accept') {
      group.members.push(userId);
      await User.findByIdAndUpdate(userId, { $push: { joinedGroups: group._id } });
    }
    await group.save();
    res.json({ message: `Request ${action}ed successfully` });
  } catch (err) {
    next(err);
  }
};

exports.searchGroups = async (req, res, next) => {
  try {
    const { adminId, privacy, minMembers } = req.query;
    const filter = {};
    if (adminId && mongoose.Types.ObjectId.isValid(adminId)) {
      filter.admin = adminId;
    }
    if (privacy === 'public') filter.isPrivate = false;
    else if (privacy === 'private') filter.isPrivate = true;

    let groups = await Group.find(filter)
      .populate('admin', 'username displayName')
      .populate('members', 'username displayName')
      .lean();

    if (minMembers && !isNaN(parseInt(minMembers))) {
      const min = parseInt(minMembers);
      groups = groups.filter(g => g.members.length >= min);
    }
    res.json({ groups });
  } catch (err) {
    next(err);
  }
};
