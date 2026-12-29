const mongoose = require('mongoose');
const Document = require('../models/Document');
const Message = require('../models/Message');
const { indexPdfDocument, deleteDocumentVectors } = require('../services/ragService');

const getPdfBucket = () =>
  new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
    bucketName: 'pdfs',
  });

const savePdfToGridFS = (buffer, fileName, userId) =>
  new Promise((resolve, reject) => {
    const bucket = getPdfBucket();
    const uploadStream = bucket.openUploadStream(fileName, {
      contentType: 'application/pdf',
      metadata: { userId: String(userId) },
    });

    uploadStream.on('error', reject);
    uploadStream.on('finish', () => resolve(uploadStream.id));
    uploadStream.end(buffer);
  });

const deletePdfFromGridFS = async (fileId) => {
  if (!fileId) return;
  try {
    await getPdfBucket().delete(fileId);
  } catch (err) {
    console.error('Failed to delete GridFS PDF:', err.message);
  }
};

const formatDoc = (doc) => ({
  id: doc._id,
  name: doc.name,
  sizeBytes: doc.sizeBytes,
  pages: doc.pages,
  chunks: doc.chunks,
  summary: doc.summary,
  hasFile: Boolean(doc.fileId),
  status: doc.status,
  uploadedAt: doc.createdAt,
});

const getDocuments = async (req, res, next) => {
  try {
    const docs = await Document.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ documents: docs.map(formatDoc) });
  } catch (err) {
    next(err);
  }
};

const uploadDocument = async (req, res, next) => {
  let docRecord = null;
  let fileId = null;

  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a PDF file' });
    }

    fileId = await savePdfToGridFS(req.file.buffer, req.file.originalname, req.user._id);

    docRecord = await Document.create({
      user: req.user._id,
      name: req.file.originalname,
      sizeBytes: req.file.size,
      fileId,
      status: 'ready',
    });

    const { pages, chunks, summary } = await indexPdfDocument({
      buffer: req.file.buffer,
      userId: req.user._id,
      documentId: docRecord._id,
      fileName: req.file.originalname,
    });

    docRecord.pages = pages;
    docRecord.chunks = chunks;
    docRecord.summary = summary;
    docRecord.status = 'ready';
    await docRecord.save();

    res.status(201).json({ document: formatDoc(docRecord) });
  } catch (err) {
    if (fileId) {
      await deletePdfFromGridFS(fileId);
    }
    if (docRecord) {
      await Document.findByIdAndDelete(docRecord._id);
    }
    next(err);
  }
};

const getDocumentFile = async (req, res, next) => {
  try {
    const doc = await Document.findOne({ _id: req.params.id, user: req.user._id });
    if (!doc) {
      return res.status(404).json({ message: 'Document not found' });
    }
    if (!doc.fileId) {
      return res.status(404).json({
        message: 'PDF file was not saved for this older upload. Re-upload this PDF to preview it.',
      });
    }

    const safeName = doc.name.replace(/["\r\n]/g, '');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${safeName}"`);

    const downloadStream = getPdfBucket().openDownloadStream(doc.fileId);
    downloadStream.on('error', (err) => {
      if (!res.headersSent) {
        res.status(404).json({ message: 'PDF file could not be loaded' });
      } else {
        next(err);
      }
    });
    downloadStream.pipe(res);
  } catch (err) {
    next(err);
  }
};

const deleteDocument = async (req, res, next) => {
  try {
    const doc = await Document.findOne({ _id: req.params.id, user: req.user._id });
    if (!doc) {
      return res.status(404).json({ message: 'Document not found' });
    }

    await deleteDocumentVectors({ userId: req.user._id, documentId: doc._id });
    await deletePdfFromGridFS(doc.fileId);
    await Message.deleteMany({ document: doc._id, user: req.user._id });
    await doc.deleteOne();

    res.json({ message: 'Document deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getDocuments,
  uploadDocument,
  getDocumentFile,
  deleteDocument,
};
