// backend/models/Favorite.js
const mongoose = require('mongoose');

const favoriteSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    apartment: { type: mongoose.Schema.Types.ObjectId, ref: 'Apartment', required: true },
  },
  { timestamps: true }
);

// prevent duplicates: a user can favorite an apartment once
favoriteSchema.index({ user: 1, apartment: 1 }, { unique: true });

module.exports = mongoose.model('Favorite', favoriteSchema);