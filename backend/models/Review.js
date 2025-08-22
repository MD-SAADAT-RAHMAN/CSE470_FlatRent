//backend/models/Review.js
const mongoose = require('mongoose');
const Apartment = require('./Apartment');

const reviewSchema = new mongoose.Schema({
    apartment: { type: mongoose.Schema.Types.ObjectId, ref: 'Apartment', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String },
}, { timestamps: true });

async function recomputeApartmentRating(apartmentId) {
    const agg = await mongoose.model('Review').aggregate([
        { $match: { apartment: new mongoose.Types.ObjectId(apartmentId) } },
        { $group: { _id: '$apartment', avg: { $avg: '$rating' }, n: { $sum: 1 } } }
    ]);
    const avg = agg[0]?.avg || 0;
    const n = agg[0]?.n || 0;
    await Apartment.findByIdAndUpdate(apartmentId, {
        $set: { avgRating: Number(avg.toFixed(2)), ratingsCount: n }
    });
}

reviewSchema.post('save', async function () {
    if (this.apartment) await recomputeApartmentRating(this.apartment);
});
reviewSchema.post(['findOneAndDelete', 'deleteOne'], async function (doc) {
    const aptId = doc?.apartment || this.getFilter?.()?.apartment;
    if (aptId) await recomputeApartmentRating(aptId);
});

module.exports = mongoose.model('Review', reviewSchema);


