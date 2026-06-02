const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    lowercase: true,
    trim: true,
    minlength: [3, 'Username must be at least 3 characters']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters']
  },
  displayName: {
    type: String,
    trim: true,
    default: ''
  },
  bio: {
    type: String,
    trim: true,
    default: ''
  },
  friends: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  friendRequests: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  joinedGroups: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Group'
  }]
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Normalize a mixed array of ObjectIds or populated objects to plain ID strings
const toIdStrings = (arr) =>
  (arr || []).map(item => (item && item._id ? item._id.toString() : item.toString()));

userSchema.methods.toPublicJSON = function() {
  return {
    _id: this._id.toString(),
    username: this.username,
    displayName: this.displayName,
    bio: this.bio,
    friends: toIdStrings(this.friends),
    friendRequests: toIdStrings(this.friendRequests),
    joinedGroups: toIdStrings(this.joinedGroups),
    createdAt: this.createdAt
  };
};

module.exports = mongoose.model('User', userSchema);
