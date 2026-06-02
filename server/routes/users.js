const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');

router.get('/', auth, userController.getAllUsers);
router.get('/:id', auth, userController.getUserById);
router.put('/:id', auth, userController.updateUser);
router.delete('/:id', auth, userController.deleteUser);
router.post('/friend-request', auth, userController.sendFriendRequest);
router.post('/friend-accept', auth, userController.acceptFriendRequest);
router.post('/friend-reject', auth, userController.rejectFriendRequest);
router.post('/friend-remove', auth, userController.removeFriend);

module.exports = router;
