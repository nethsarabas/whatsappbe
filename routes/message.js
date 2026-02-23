const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const auth = require('../middleware/auth');

router.get('/all', auth, messageController.getAllMessages);
router.get('/:business_id', auth, messageController.getMessageHistory);

module.exports = router;
