const express = require('express');
const { getMessages, askQuestion } = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/:documentId', getMessages);
router.post('/', askQuestion);

module.exports = router;
