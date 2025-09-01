const ReviewService = require('../services/reviewService');

class ReviewController {
    // Create a new review
    static async createReview(req, res) {
        try {
            const result = await ReviewService.createReview(req.body, req.user.userId);
            res.status(201).json(result);
        } catch (error) {
            res.status(500).json({ message: 'Error creating review', error });
        }
    }

    // Get reviews for a specific apartment
    static async getReviewsByApartment(req, res) {
        try {
            const reviews = await ReviewService.getReviewsByApartment(req.params.apartmentId);
            res.json(reviews);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching reviews', error });
        }
    }

    // Delete a review
    static async deleteReview(req, res) {
        try {
            const { reviewId } = req.params;
            const result = await ReviewService.deleteReview(reviewId, req.user.userId, req.user.role);
            res.json(result);
        } catch (error) {
            res.status(500).json({ message: 'Error deleting review', error });
        }
    }

    // Get all reviews (admin only)
    static async getAllReviews(req, res) {
        try {
            const reviews = await ReviewService.getAllReviews();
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

            const updatedReview = await ReviewService.updateReview(
                reviewId,
                { rating, comment },
                req.user.userId,
                req.user.role
            );
            res.json(updatedReview);
        } catch (error) {
            res.status(500).json({ message: 'Error updating review', error });
        }
    }
}

module.exports = ReviewController;
