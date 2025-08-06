//backend/models/Review.js
const mongoose = require('mongoose');

// Define Review Schema
const reviewSchema = new mongoose.Schema({
    apartment: { type: mongoose.Schema.Types.ObjectId, ref: 'Apartment', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, maxlength: 600 },
}, { timestamps: true });

module.exports = mongoose.model('Review', reviewSchema);
// Export the Review model based on the reviewSchema