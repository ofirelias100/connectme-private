require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Group = require('./models/Group');
const Post = require('./models/Post');
const Message = require('./models/Message');
const config = require('./config');

const seedData = async () => {
  // Create users
  const users = [];
  const userData = [
    { username: 'alice', password: 'password123', displayName: 'Alice Johnson', bio: 'Software developer and coffee lover' },
    { username: 'bob', password: 'password123', displayName: 'Bob Smith', bio: 'Full-stack engineer, hiking enthusiast' },
    { username: 'charlie', password: 'password123', displayName: 'Charlie Brown', bio: 'UX designer, dog person' },
    { username: 'diana', password: 'password123', displayName: 'Diana Prince', bio: 'Data scientist, always learning' },
    { username: 'eve', password: 'password123', displayName: 'Eve Wilson', bio: 'DevOps engineer, automation geek' }
  ];

  for (const u of userData) {
    const user = await User.create(u);
    users.push(user);
  }

  // Set up friendships
  users[0].friends = [users[1]._id, users[2]._id, users[3]._id];
  users[1].friends = [users[0]._id, users[2]._id, users[4]._id];
  users[2].friends = [users[0]._id, users[1]._id];
  users[3].friends = [users[0]._id, users[4]._id];
  users[4].friends = [users[1]._id, users[3]._id];

  // Friend requests
  users[3].friendRequests = [users[2]._id];
  users[4].friendRequests = [users[0]._id];

  for (const u of users) await u.save();

  // Create groups
  const group1 = await Group.create({
    title: 'Tech Innovators',
    description: 'A community for discussing the latest in technology and innovation',
    admin: users[0]._id,
    members: [users[0]._id, users[1]._id, users[2]._id, users[3]._id],
    isPrivate: false
  });

  const group2 = await Group.create({
    title: 'Hiking Adventures',
    description: 'Share your hiking trails, tips, and beautiful scenery photos',
    admin: users[1]._id,
    members: [users[1]._id, users[0]._id, users[4]._id],
    isPrivate: false
  });

  const group3 = await Group.create({
    title: 'Secret Project Alpha',
    description: 'Private group for our confidential startup planning',
    admin: users[3]._id,
    members: [users[3]._id, users[4]._id],
    isPrivate: true,
    pendingRequests: [users[0]._id, users[2]._id]
  });

  // Update user joinedGroups
  users[0].joinedGroups = [group1._id, group2._id];
  users[1].joinedGroups = [group1._id, group2._id];
  users[2].joinedGroups = [group1._id];
  users[3].joinedGroups = [group1._id, group3._id];
  users[4].joinedGroups = [group2._id, group3._id];
  for (const u of users) await u.save();

  // Create posts with varied timestamps
  const now = new Date();
  const posts = [
    { author: users[0]._id, content: 'Just launched my new portfolio website! Check it out and let me know what you think.', targetGroup: null, createdAt: new Date(now - 30 * 24 * 60 * 60 * 1000) },
    { author: users[1]._id, content: 'Working on a fascinating machine learning project. The results are promising!', targetGroup: null, createdAt: new Date(now - 28 * 24 * 60 * 60 * 1000) },
    { author: users[0]._id, content: 'Has anyone tried the new React Server Components? Game changer for performance.', targetGroup: group1._id, createdAt: new Date(now - 25 * 24 * 60 * 60 * 1000) },
    { author: users[2]._id, content: 'Redesigned our dashboard UI - decreased user confusion by 40% according to A/B tests.', targetGroup: group1._id, createdAt: new Date(now - 22 * 24 * 60 * 60 * 1000) },
    { author: users[3]._id, content: 'Deep learning frameworks comparison: PyTorch vs TensorFlow in 2024. Thread incoming...', targetGroup: group1._id, createdAt: new Date(now - 20 * 24 * 60 * 60 * 1000) },
    { author: users[1]._id, content: 'Conquered Mount Whitney last weekend! 14,505 feet of pure adventure.', targetGroup: group2._id, createdAt: new Date(now - 18 * 24 * 60 * 60 * 1000) },
    { author: users[4]._id, content: 'Pro tip: always bring extra water and a headlamp, even for day hikes.', targetGroup: group2._id, createdAt: new Date(now - 15 * 24 * 60 * 60 * 1000) },
    { author: users[0]._id, content: 'Trail running season is here! Who wants to join for a group run this Saturday?', targetGroup: group2._id, createdAt: new Date(now - 12 * 24 * 60 * 60 * 1000) },
    { author: users[2]._id, content: 'Just finished reading "Design of Everyday Things". Highly recommend for any designer.', targetGroup: null, createdAt: new Date(now - 10 * 24 * 60 * 60 * 1000) },
    { author: users[3]._id, content: 'Our Q4 planning is coming together nicely. Exciting times ahead!', targetGroup: group3._id, createdAt: new Date(now - 8 * 24 * 60 * 60 * 1000) },
    { author: users[4]._id, content: 'Automated our entire CI/CD pipeline. Deployments went from 2 hours to 5 minutes!', targetGroup: group1._id, createdAt: new Date(now - 6 * 24 * 60 * 60 * 1000) },
    { author: users[1]._id, content: 'Open source contribution tip: start with documentation fixes. Easy way to get involved.', targetGroup: null, createdAt: new Date(now - 5 * 24 * 60 * 60 * 1000) },
    { author: users[0]._id, content: 'TypeScript 5.3 features are incredible. Pattern matching is finally here!', targetGroup: group1._id, createdAt: new Date(now - 3 * 24 * 60 * 60 * 1000) },
    { author: users[3]._id, content: 'Sunset from the summit was absolutely breathtaking. Nature never disappoints.', targetGroup: group2._id, createdAt: new Date(now - 2 * 24 * 60 * 60 * 1000) },
    { author: users[4]._id, content: 'Infrastructure costs down 60% after migrating to serverless. Happy to share our approach.', targetGroup: group3._id, createdAt: new Date(now - 1 * 24 * 60 * 60 * 1000) },
    { author: users[2]._id, content: 'Accessibility is not optional. Here are 5 quick wins for any web app.', targetGroup: group1._id, createdAt: new Date(now - 45 * 24 * 60 * 60 * 1000) },
    { author: users[0]._id, content: 'Morning coffee and code - the perfect combination for productivity.', targetGroup: null, createdAt: new Date(now - 60 * 24 * 60 * 60 * 1000) },
    { author: users[1]._id, content: 'Kubernetes tips: use resource limits and liveness probes from day one.', targetGroup: group1._id, createdAt: new Date(now - 75 * 24 * 60 * 60 * 1000) }
  ];

  await Post.insertMany(posts);

  // Seed some messages
  await Message.insertMany([
    { sender: users[0]._id, receiver: users[1]._id, content: 'Hey Bob! How is the ML project going?', createdAt: new Date(now - 2 * 24 * 60 * 60 * 1000) },
    { sender: users[1]._id, receiver: users[0]._id, content: 'Great! We hit 95% accuracy on the validation set!', createdAt: new Date(now - 2 * 24 * 60 * 60 * 1000 + 3600000) },
    { sender: users[0]._id, receiver: users[1]._id, content: 'That is amazing! Want to present it at the next tech talk?', createdAt: new Date(now - 1 * 24 * 60 * 60 * 1000) }
  ]);

  console.log('Database seeded successfully!');
  console.log('Login credentials: username: alice/bob/charlie/diana/eve, password: password123');
};

const run = async () => {
  try {
    await User.deleteMany({});
    await Group.deleteMany({});
    await Post.deleteMany({});
    await Message.deleteMany({});
    await seedData();
  } catch (err) {
    console.error('Seed error:', err);
  }
};

// Allow running as standalone script
if (require.main === module) {
  mongoose.connect(config.MONGO_URI).then(async () => {
    await run();
    process.exit(0);
  });
}

module.exports = { run };
