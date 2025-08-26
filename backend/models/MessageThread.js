// backend/models/MessageThread.js
const mongoose = require('mongoose');

const messageThreadSchema = new mongoose.Schema({
  apartment: { type: mongoose.Schema.Types.ObjectId, ref: 'Apartment', required: true, index: true },
  buyer:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  seller:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  lastMsgAt: { type: Date, index: true },
  lastMsg:   { type: String }, // for fast listing
}, { timestamps: true });

messageThreadSchema.index({ buyer: 1, seller: 1, apartment: 1 }, { unique: true });
module.exports = mongoose.model('MessageThread', messageThreadSchema);
