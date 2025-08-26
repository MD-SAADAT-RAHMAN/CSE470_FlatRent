// backend/models/Flag.js
const mongoose = require('mongoose');
const flagSchema = new mongoose.Schema({
  kind: { type: String, enum: ['review', 'message', 'apartment'], required: true, index: true },
  refId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reason: { type: String, trim: true },
  status: { type: String, enum: ['open', 'closed'], default: 'open', index: true },
}, { timestamps: true });

flagSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Flag', flagSchema);

