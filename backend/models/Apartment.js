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

  // NEW: metrics for Featured/Trending
  views: { type: Number, default: 0, index: true },
  avgRating: { type: Number, default: 0 },
  ratingsCount: { type: Number, default: 0, index: true },
  isFeatured: { type: Boolean, default: false },

  viewsDecay: { type: Number, default: 0, index: true }, // decayed views
  viewsUpdatedAt: { type: Date }, // last time we updated the decayed counter

  // NEW: soft delete
  visible: { type: Boolean, default: true, index: true }, // <— NEW
  isFeatured: { type: Boolean, default: false },

  // NEW: approval workflow
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending', index: true },

  // owner of the apartment
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
}, { timestamps: true });

// helpful indexes
apartmentSchema.index({ owner: 1, createdAt: -1 });
apartmentSchema.index({ isFeatured: 1, updatedAt: -1 });

// Optional virtual score (not persisted)
apartmentSchema.virtual('score').get(function () {
  const v = this.views || 0;
  const r = (this.avgRating || 0) * (this.ratingsCount || 0);
  return (v * 0.6) + (r * 0.4);
});

const Apartment = mongoose.model('Apartment', apartmentSchema);
module.exports = Apartment;
