// backend/routes/reviews.js

const express = require('express');
const Review = require('../models/Review');
const { authMiddleware } = require('../middleware/authMiddleware');  // Corrected import
const router = express.Router();

// POST /api/reviews — add a review (logged-in users only)
// routes/reviews.js
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { apartment, rating, comment } = req.body;

        const newReview = await Review.create({
            apartment,
            rating,
            comment,
            user: req.user.userId, // <-- enforce logged-in user
        });

        const populated = await newReview.populate('user', 'name email'); // <-- populate with email
        res.status(201).json(populated);
    } catch (err) {
        res.status(500).json({ message: 'Error creating review', error: err });
    }
});


// GET /api/reviews/:apartmentId — list reviews for one apartment
router.get('/:apartmentId', async (req, res) => {
    try {
        const reviews = await Review.find({ apartment: req.params.apartmentId })
            .populate('user', 'name email')
            .select('comment rating createdAt user'); // Ensure createdAt is included

        res.json(reviews);
    } catch (err) {
        res.status(500).json({ message: 'Error fetching reviews', error: err });
    }
});


// DELETE /api/reviews/:reviewId — only author can delete (or admin if you want)
router.delete('/:reviewId', authMiddleware, async (req, res) => {  // Use authMiddleware here
    try {
        const { reviewId } = req.params;
        const review = await Review.findById(reviewId).select('user');
        if (!review) return res.status(404).json({ message: 'Review not found' });

        const isAuthor = review.user.toString() === req.user.userId;
        const isAdmin = req.user.role === 'admin'; // works if you want admin override
        if (!isAuthor && !isAdmin) {
            return res.status(403).json({ message: 'Forbidden: cannot delete others’ reviews' });
        }

        await review.deleteOne();
        res.json({ message: 'Review deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Error deleting review', error: err });
    }
});

module.exports = router;
