//backend/models/Review.js
const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
    apartment: { type: mongoose.Schema.Types.ObjectId, ref: 'Apartment', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // <-- must exist
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Review', reviewSchema);

