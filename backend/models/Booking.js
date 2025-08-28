// backend/models/Booking.js
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  apartment: { type: mongoose.Schema.Types.ObjectId, ref: 'Apartment', required: true, index: true },
  buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  startsAt: { type: Date, required: true, index: true },
  status: { type: String, enum: ['pending', 'approved', 'declined', 'canceled'], default: 'pending', index: true },
  note: { type: String },

  // NEW: Enhanced booking details
  bookingReference: { type: String, unique: true }, // For confirmation
  cancellationPolicy: { type: String, default: '24h' }, // '24h', '48h', 'no-refund'
  canCancel: { type: Boolean, default: true },
  cancellationDeadline: { type: Date }, // When cancellation is no longer allowed
  totalAmount: { type: Number }, // If there's a booking fee
  paymentStatus: { type: String, enum: ['pending', 'paid', 'refunded'], default: 'pending' },

  // NEW: Contact details for confirmation
  buyerContact: {
    phone: String,
    email: String
  },

  // NEW: Booking metadata
  bookingType: { type: String, enum: ['viewing', 'rental', 'purchase'], default: 'viewing' },
  duration: { type: Number, default: 1 }, // Duration in hours/days
  specialRequests: String,

}, { timestamps: true });

bookingSchema.index({ seller: 1, startsAt: -1 });
bookingSchema.index({ buyer: 1, startsAt: -1 });
// Removed duplicate bookingReference index - it's already defined as unique in schema

// Generate booking reference before saving
bookingSchema.pre('save', function (next) {
  if (!this.bookingReference) {
    this.bookingReference = 'BK' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();
  }

  // Set cancellation deadline based on policy
  if (this.startsAt && this.cancellationPolicy) {
    const hours = this.cancellationPolicy === '24h' ? 24 :
      this.cancellationPolicy === '48h' ? 48 : 0;
    this.cancellationDeadline = new Date(this.startsAt.getTime() - (hours * 60 * 60 * 1000));
  }

  next();
});

// Virtual for checking if booking can be cancelled
bookingSchema.virtual('canBeCancelled').get(function () {
  if (!this.canCancel) return false;
  if (this.status === 'canceled' || this.status === 'declined') return false;
  if (this.cancellationDeadline && new Date() > this.cancellationDeadline) return false;
  return true;
});

module.exports = mongoose.model('Booking', bookingSchema);
