const express = require('express');
const router = express.Router();
const groupController = require('../controllers/groupController');
const auth = require('../middleware/auth');

router.get('/search', auth, groupController.searchGroups);
router.get('/', auth, groupController.getAllGroups);
router.post('/', auth, groupController.createGroup);
router.get('/:id', auth, groupController.getGroupById);
router.put('/:id', auth, groupController.updateGroup);
router.delete('/:id', auth, groupController.deleteGroup);
router.post('/:id/join', auth, groupController.joinGroup);
router.post('/:id/leave', auth, groupController.leaveGroup);
router.post('/:id/handle-request', auth, groupController.handleJoinRequest);

module.exports = router;
