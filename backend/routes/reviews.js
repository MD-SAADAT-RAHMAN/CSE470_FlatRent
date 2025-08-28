// backend/routes/reviews.js
const express = require('express');
const ReviewController = require('../controllers/reviewController');
const { authMiddleware } = require('../middleware/authMiddleware');
const router = express.Router();

// POST /api/reviews — add a review (logged-in users only)
router.post('/', authMiddleware, ReviewController.createReview);

// GET /api/reviews/:apartmentId — list reviews for one apartment
router.get('/:apartmentId', ReviewController.getReviewsByApartment);

// PUT /api/reviews/:reviewId — update a review (author or admin only)
router.put('/:reviewId', authMiddleware, ReviewController.updateReview);

// DELETE /api/reviews/:reviewId — only author can delete (or admin if you want)
router.delete('/:reviewId', authMiddleware, ReviewController.deleteReview);

module.exports = router;
