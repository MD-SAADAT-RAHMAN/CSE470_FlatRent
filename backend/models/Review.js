//backend/models/Review.js
const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
    apartment: { type: mongoose.Schema.Types.ObjectId, ref: 'Apartment' },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rating: { type: Number, required: true },
    comment: { type: String, required: true }
}, { timestamps: true });  // Ensure that timestamps are enabled

const Review = mongoose.model('Review', reviewSchema);
module.exports = Review;
