const express = require('express');
const router = express.Router();
const messagesController = require('../controllers/messages.controller');
const { protect, authorizeRoles } = require('../middleware/auth.middleware');

router.use(protect, authorizeRoles('admin', 'customer', 'technician'));

router.get('/conversations', messagesController.listConversations);
router.get('/conversations/:id/messages', messagesController.getConversationMessages);
router.post('/conversations/:id/messages', messagesController.sendConversationMessage);

module.exports = router;
