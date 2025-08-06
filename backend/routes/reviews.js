//backend/routes/reviews.js

const express = require('express');
const Review = require('../models/Review');
const authMiddleware = require('../middleware/authMiddleware');
const router = express.Router();

// POST /api/reviews — add a review (logged-in users only)
router.post(
    "/",
    authMiddleware,
    async (req, res) => {
        const { apartment, rating, comment } = req.body;
        try {
            const newReview = await Review.create({
                apartment,
                user: req.user.userId,
                rating,
                comment
            });
            return res.status(201).json(newReview);
        } catch (err) {
            return res.status(400).json({ message: "Error adding review", error: err });
        }
    }
);


// GET /api/reviews/:apartmentId — list reviews for one apartment
router.get('/:apartmentId', async (req, res) => {
    try {
        const reviews = await Review.find({ apartment: req.params.apartmentId })
            .populate('user', 'email');
        res.json(reviews);
    } catch (err) {
        res.status(500).json({ message: 'Error fetching reviews', error: err });
    }
});

module.exports = router;
