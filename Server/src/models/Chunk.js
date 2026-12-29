const mongoose = require('mongoose');

const chunkSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    document: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Document',
      required: true,
      index: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    page: {
      type: Number,
      required: true,
      default: 1,
    },
    content: {
      type: String,
      required: true,
    },
    embedding: {
      type: [Number],
      required: true,
    },
  },
  { timestamps: true }
);

chunkSchema.index({ user: 1, document: 1 });

module.exports = mongoose.model('Chunk', chunkSchema);
