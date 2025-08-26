// backend/models/Booking.js
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  apartment: { type: mongoose.Schema.Types.ObjectId, ref: 'Apartment', required: true, index: true },
  buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  startsAt: { type: Date, required: true, index: true },
  status: { type: String, enum: ['pending', 'approved', 'declined', 'canceled'], default: 'pending', index: true },
  note: { type: String }
}, { timestamps: true });

bookingSchema.index({ seller: 1, startsAt: -1 });
bookingSchema.index({ buyer: 1, startsAt: -1 });
module.exports = mongoose.model('Booking', bookingSchema);
