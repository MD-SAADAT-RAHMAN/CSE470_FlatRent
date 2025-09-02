// backend/models/Apartment.js
const mongoose = require('mongoose');

// Define the schema for the apartments
const apartmentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  location: { type: String, required: true },
  rent: { type: String, required: true },
  beds: { type: Number, required: true },
  baths: { type: Number, required: true },
  size: { type: String, required: true },
  image: { type: String },

  // NEW: Viewing System
  viewingSlots: { type: Number, default: 5, min: 0 }, // Max viewings per day
  viewingHours: { type: String, default: "9:00-17:00" }, // When viewings are allowed

  // NEW: Rental Units System
  totalRentalUnits: { type: Number, default: 1, min: 0 }, // Total units for rent
  availableRentalUnits: { type: Number, default: 1, min: 0 }, // Currently available
  unitDetails: [{
    unitNumber: { type: String, required: true },
    status: { type: String, enum: ['available', 'rented', 'reserved'], default: 'available' },
    rentedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rentedAt: { type: Date }
  }],

  // Legacy fields (keeping for backward compatibility)
  isFurnished: { type: Boolean, default: false },
  maxOccupants: { type: Number, default: 2 },

  // NEW: metrics for Featured/Trending
  views: { type: Number, default: 0, index: true },
  avgRating: { type: Number, default: 0 },
  ratingsCount: { type: Number, default: 0, index: true },
  isFeatured: { type: Boolean, default: false },

  viewsDecay: { type: Number, default: 0, index: true }, // decayed views
  viewsUpdatedAt: { type: Date }, // last time we updated the decayed counter

  // NEW: soft delete
  visible: { type: Boolean, default: true, index: true }, // true if the apartment is visible to the public

  // NEW: approval workflow
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending', index: true },

  // owner of the apartment
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
}, { timestamps: true }); // timestamps: true adds createdAt and updatedAt fields to the schema

// helpful indexes
apartmentSchema.index({ owner: 1, createdAt: -1 });
apartmentSchema.index({ isFeatured: 1, updatedAt: -1 });
apartmentSchema.index({ availableRentalUnits: 1 }); // For rental availability queries
apartmentSchema.index({ viewingSlots: 1 }); // For viewing availability queries

// Virtual for rental availability status
apartmentSchema.virtual('rentalAvailabilityStatus').get(function () {
  if (this.availableRentalUnits <= 0) return 'out-of-stock';
  if (this.availableRentalUnits <= 2) return 'limited';
  return 'available';
});

// Virtual for viewing availability status
apartmentSchema.virtual('viewingAvailabilityStatus').get(function () {
  if (this.viewingSlots <= 0) return 'no-viewings';
  if (this.viewingSlots <= 2) return 'limited-viewings';
  return 'viewings-available';
});

// Virtual for rental out-of-stock check
apartmentSchema.virtual('isRentalOutOfStock').get(function () {
  return this.availableRentalUnits <= 0;
});

// Virtual for viewing availability check
apartmentSchema.virtual('hasViewingSlots').get(function () {
  return this.viewingSlots > 0;
});

// Optional virtual score (not persisted)
apartmentSchema.virtual('score').get(function () {
  const v = this.views || 0;
  const r = (this.avgRating || 0) * (this.ratingsCount || 0);
  return (v * 0.6) + (r * 0.4);
});

const Apartment = mongoose.model('Apartment', apartmentSchema);
module.exports = Apartment;
