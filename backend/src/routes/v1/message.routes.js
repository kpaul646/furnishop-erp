const express = require('express');
const router = express.Router();
const messageController = require('../../controllers/message.controller');
const { authenticate, authorize } = require('../../middleware/auth.middleware');

router.use(authenticate);
router.post('/send', authorize('users.read'), messageController.sendMessage);

module.exports = router;
