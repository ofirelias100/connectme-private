const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/search', auth, postController.searchPosts);
router.get('/analytics', auth, postController.getPostAnalytics);
router.get('/group/:groupId', auth, postController.getGroupPosts);
router.get('/user/:userId', auth, postController.getUserPosts);
router.get('/', auth, postController.getAllPosts);
router.post('/', auth, upload.single('media'), postController.createPost);
router.get('/:id', auth, postController.getPostById);
router.put('/:id', auth, postController.updatePost);
router.delete('/:id', auth, postController.deletePost);

module.exports = router;
