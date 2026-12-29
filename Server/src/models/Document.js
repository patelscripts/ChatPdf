const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    sizeBytes: {
      type: Number,
      required: true,
    },
    pages: {
      type: Number,
      default: 0,
    },
    chunks: {
      type: Number,
      default: 0,
    },
    summary: {
      type: String,
      default: '',
    },
    fileId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    status: {
      type: String,
      enum: ['ready', 'failed'],
      default: 'ready',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Document', documentSchema);
