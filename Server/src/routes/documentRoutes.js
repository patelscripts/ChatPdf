const express = require('express');
const {
  getDocuments,
  uploadDocument,
  getDocumentFile,
  deleteDocument,
} = require('../controllers/documentController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getDocuments);
router.post('/upload', upload.single('file'), uploadDocument);
router.get('/:id/file', getDocumentFile);
router.delete('/:id', deleteDocument);

module.exports = router;
