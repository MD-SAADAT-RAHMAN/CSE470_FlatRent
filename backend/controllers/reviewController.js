const Review = require('../models/Review');

class ReviewController {
    // Create a new review
    static async createReview(req, res) {
        try {
            const { apartment, rating, comment } = req.body;

            const newReview = await Review.create({
                apartment,
                rating,
                comment,
                user: req.user.userId,
            });

            const populated = await newReview.populate('user', 'name email');
            res.status(201).json(populated);
        } catch (error) {
            res.status(500).json({ message: 'Error creating review', error });
        }
    }

    // Get reviews for a specific apartment
    static async getReviewsByApartment(req, res) {
        try {
            const reviews = await Review.find({ apartment: req.params.apartmentId })
                .populate('user', 'name email')
                .select('comment rating createdAt user');

            res.json(reviews);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching reviews', error });
        }
    }

    // Delete a review
    static async deleteReview(req, res) {
        try {
            const { reviewId } = req.params;
            const review = await Review.findById(reviewId).select('user');

            if (!review) {
                return res.status(404).json({ message: 'Review not found' });
            }

            const isAuthor = review.user.toString() === req.user.userId;
            const isAdmin = req.user.role === 'admin';

            if (!isAuthor && !isAdmin) {
                return res.status(403).json({ message: 'Forbidden: cannot delete others\' reviews' });
            }

            await review.deleteOne();
            res.json({ message: 'Review deleted successfully' });
        } catch (error) {
            res.status(500).json({ message: 'Error deleting review', error });
        }
    }

    // Get all reviews (admin only)
    static async getAllReviews(req, res) {
        try {
            const reviews = await Review.find()
                .populate('user', 'name email')
                .populate('apartment', 'title')
                .sort({ createdAt: -1 });

            res.json(reviews);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching all reviews', error });
        }
    }

    // Update a review
    static async updateReview(req, res) {
        try {
            const { reviewId } = req.params;
            const { rating, comment } = req.body;

            const review = await Review.findById(reviewId).select('user');

            if (!review) {
                return res.status(404).json({ message: 'Review not found' });
            }

            const isAuthor = review.user.toString() === req.user.userId;
            const isAdmin = req.user.role === 'admin';

            if (!isAuthor && !isAdmin) {
                return res.status(403).json({ message: 'Forbidden: cannot update others\' reviews' });
            }

            const updatedReview = await Review.findByIdAndUpdate(
                reviewId,
                { rating, comment },
                { new: true, runValidators: true }
            ).populate('user', 'name email');

            res.json(updatedReview);
        } catch (error) {
            res.status(500).json({ message: 'Error updating review', error });
        }
    }
}

module.exports = ReviewController;
