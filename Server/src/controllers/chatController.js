const { z } = require('zod');
const Document = require('../models/Document');
const Message = require('../models/Message');
const { answerQuestion } = require('../services/ragService');

const askSchema = z.object({
  documentId: z.string().min(1, 'Document ID is required'),
  question: z.string().trim().min(1, 'Question cannot be empty').max(2000),
});

const formatMessage = (msg) => ({
  id: msg._id,
  role: msg.role,
  text: msg.text,
  citations: msg.citations || [],
  createdAt: msg.createdAt,
});

const getMessages = async (req, res, next) => {
  try {
    const doc = await Document.findOne({ _id: req.params.documentId, user: req.user._id });
    if (!doc) {
      return res.status(404).json({ message: 'Document not found' });
    }

    const messages = await Message.find({
      user: req.user._id,
      document: doc._id,
    }).sort({ createdAt: 1 });

    res.json({ messages: messages.map(formatMessage) });
  } catch (err) {
    next(err);
  }
};

const askQuestion = async (req, res, next) => {
  try {
    const parsed = askSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: parsed.error.issues[0]?.message || 'Invalid input' });
    }

    const { documentId, question } = parsed.data;
    const doc = await Document.findOne({ _id: documentId, user: req.user._id });

    if (!doc) {
      return res.status(404).json({ message: 'Document not found' });
    }

    const userMsg = await Message.create({
      user: req.user._id,
      document: doc._id,
      role: 'user',
      text: question,
    });

    const answer = await answerQuestion({
      userId: req.user._id,
      documentId: doc._id,
      question,
      fileName: doc.name,
    });

    const assistantMsg = await Message.create({
      user: req.user._id,
      document: doc._id,
      role: 'assistant',
      text: answer.text,
      citations: answer.citations,
    });

    res.json({
      userMessage: formatMessage(userMsg),
      assistantMessage: formatMessage(assistantMsg),
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getMessages,
  askQuestion,
};
