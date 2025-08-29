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
}, { timestamps: true });

// Compound indexes for different conversation types
messageThreadSchema.index({ buyer: 1, seller: 1, apartment: 1 }, { unique: true, sparse: true });
messageThreadSchema.index({ admin: 1, buyer: 1 }, { unique: true, sparse: true });
messageThreadSchema.index({ admin: 1, seller: 1 }, { unique: true, sparse: true });
module.exports = mongoose.model('MessageThread', messageThreadSchema);
