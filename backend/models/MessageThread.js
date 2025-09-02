// backend/models/MessageThread.js
const mongoose = require('mongoose');

const messageThreadSchema = new mongoose.Schema({
  apartment: { type: mongoose.Schema.Types.ObjectId, ref: 'Apartment', required: false, index: true }, // Optional for admin conversations
  buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false, index: true }, // Optional for admin conversations
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false, index: true }, // Optional for admin conversations
  admin: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false, index: true }, // For admin conversations
  type: { type: String, enum: ['apartment', 'admin'], default: 'apartment' }, // Type of conversation
  lastMsgAt: { type: Date, index: true },
  lastMsg: { type: String }, // for fast listing

  // Per-user soft delete tracking
  deletedBy: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    deletedAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

// Only create the apartment thread unique index - only for apartment threads
messageThreadSchema.index({ buyer: 1, seller: 1, apartment: 1 }, {
  unique: true,
  sparse: true,
  partialFilterExpression: { type: 'apartment' }
});

module.exports = mongoose.model('MessageThread', messageThreadSchema);
