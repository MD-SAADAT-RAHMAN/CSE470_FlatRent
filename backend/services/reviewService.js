const Review = require('../models/Review');

class ReviewService {
    static async createReview(reviewData, userId) {
        try {
            const { apartment, rating, comment } = reviewData;

            const newReview = await Review.create({
                apartment,
                rating,
                comment,
                user: userId,
            });

            return await newReview.populate('user', 'name email');
        } catch (error) {
            throw error;
        }
    }

    static async getReviewsByApartment(apartmentId) {
        try {
            return await Review.find({ apartment: apartmentId })
                .populate('user', 'name email')
                .select('comment rating createdAt user');
        } catch (error) {
            throw error;
        }
    }

    static async deleteReview(reviewId, userId, userRole) {
        try {
            const review = await Review.findById(reviewId).select('user');

            if (!review) {
                throw new Error('Review not found');
            }

            const isAuthor = review.user.toString() === userId;
            const isAdmin = userRole === 'admin';

            if (!isAuthor && !isAdmin) {
                throw new Error('Forbidden: cannot delete others\' reviews');
            }

            await review.deleteOne();
            return { message: 'Review deleted successfully' };
        } catch (error) {
            throw error;
        }
    }

    static async getAllReviews() {
        try {
            return await Review.find()
                .populate('user', 'name email')
                .populate('apartment', 'title')
                .sort({ createdAt: -1 });
        } catch (error) {
            throw error;
        }
    }

    static async updateReview(reviewId, updateData, userId, userRole) {
        try {
            const review = await Review.findById(reviewId).select('user');

            if (!review) {
                throw new Error('Review not found');
            }

            const isAuthor = review.user.toString() === userId;
            const isAdmin = userRole === 'admin';

            if (!isAuthor && !isAdmin) {
                throw new Error('Forbidden: cannot update others\' reviews');
            }

            const updatedReview = await Review.findByIdAndUpdate(
                reviewId,
                updateData,
                { new: true, runValidators: true }
            ).populate('user', 'name email');

            return updatedReview;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = ReviewService;
