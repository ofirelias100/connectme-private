const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const auth = require('../middleware/auth');

router.get('/:friendId', auth, messageController.getConversation);
router.post('/', auth, messageController.sendMessage);

module.exports = router;
