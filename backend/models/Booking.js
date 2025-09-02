// backend/models/Booking.js
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  apartment: { type: mongoose.Schema.Types.ObjectId, ref: 'Apartment', required: true, index: true },
  buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },

  // REQUIRED: Booking type determines the rest of the fields
  bookingType: { type: String, enum: ['viewing', 'rental'], required: true, index: true },

  // For viewing bookings
  viewingDate: { type: Date, index: true }, // When the viewing is scheduled
  viewingDuration: { type: Number, default: 1 }, // Duration in hours
  viewingNote: { type: String }, // Special requests for viewing

  // For rental bookings
  unitNumber: { type: String }, // Specific unit being rented
  moveInDate: { type: Date }, // When tenant moves in
  leaseDuration: { type: Number }, // Lease duration in months
  depositAmount: { type: Number }, // Security deposit
  monthlyRent: { type: Number }, // Monthly rent amount
  rentalNote: { type: String }, // Special requests for rental

  // Common fields
  status: { type: String, enum: ['pending', 'approved', 'declined', 'canceled'], default: 'pending', index: true },
  note: { type: String }, // General note (legacy field)

  // Enhanced booking details
  bookingReference: { type: String, unique: true }, // For confirmation
  cancellationPolicy: { type: String, default: '24h' }, // '24h', '48h', 'no-refund'
  canCancel: { type: Boolean, default: true },
  cancellationDeadline: { type: Date }, // When cancellation is no longer allowed
  totalAmount: { type: Number }, // If there's a booking fee
  paymentStatus: { type: String, enum: ['pending', 'paid', 'refunded'], default: 'pending' },

  // Contact details for confirmation
  buyerContact: {
    phone: String,
    email: String
  },

  // Legacy fields (keeping for backward compatibility)
  startsAt: { type: Date, index: true }, // Maps to viewingDate or moveInDate
  endDate: { type: Date }, // Maps to viewing end or lease end
  duration: { type: Number, default: 1 }, // Maps to viewingDuration or leaseDuration
  specialRequests: String, // Maps to viewingNote or rentalNote

}, { timestamps: true });

// Indexes for different booking types
bookingSchema.index({ seller: 1, viewingDate: -1 });
bookingSchema.index({ buyer: 1, viewingDate: -1 });
bookingSchema.index({ seller: 1, moveInDate: -1 });
bookingSchema.index({ buyer: 1, moveInDate: -1 });
bookingSchema.index({ bookingType: 1, status: 1 });
// Removed duplicate bookingReference index - it's already defined as unique in schema

// Generate booking reference before saving
bookingSchema.pre('save', function (next) {
  if (!this.bookingReference) {
    this.bookingReference = 'BK' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();
  }

  // Map legacy fields to new fields for backward compatibility
  if (this.bookingType === 'viewing') {
    if (this.startsAt && !this.viewingDate) {
      this.viewingDate = this.startsAt;
    }
    if (this.duration && !this.viewingDuration) {
      this.viewingDuration = this.duration;
    }
    if (this.specialRequests && !this.viewingNote) {
      this.viewingNote = this.specialRequests;
    }
  } else if (this.bookingType === 'rental') {
    if (this.startsAt && !this.moveInDate) {
      this.moveInDate = this.startsAt;
    }
    if (this.duration && !this.leaseDuration) {
      this.leaseDuration = this.duration;
    }
    if (this.specialRequests && !this.rentalNote) {
      this.rentalNote = this.specialRequests;
    }
  }

  // Set cancellation deadline based on policy, 24h, 48h, no-refund
  const relevantDate = this.bookingType === 'viewing' ? this.viewingDate : this.moveInDate;
  if (relevantDate && this.cancellationPolicy) {
    const hours = this.cancellationPolicy === '24h' ? 24 :
      this.cancellationPolicy === '48h' ? 48 : 0;
    this.cancellationDeadline = new Date(relevantDate.getTime() - (hours * 60 * 60 * 1000));
  }

  next();
});

// Virtual for checking if booking can be cancelled, pending, approved, declined, canceled
bookingSchema.virtual('canBeCancelled').get(function () {
  if (!this.canCancel) return false;
  if (this.status === 'canceled' || this.status === 'declined') return false;
  if (this.cancellationDeadline && new Date() > this.cancellationDeadline) return false;
  return true;
});

// Virtual for getting the relevant date based on booking type
bookingSchema.virtual('relevantDate').get(function () {
  return this.bookingType === 'viewing' ? this.viewingDate : this.moveInDate;
});

// Virtual for getting the relevant duration based on booking type
bookingSchema.virtual('relevantDuration').get(function () {
  return this.bookingType === 'viewing' ? this.viewingDuration : this.leaseDuration;
});

// Virtual for getting the relevant note based on booking type
bookingSchema.virtual('relevantNote').get(function () {
  return this.bookingType === 'viewing' ? this.viewingNote : this.rentalNote;
});

module.exports = mongoose.model('Booking', bookingSchema);
