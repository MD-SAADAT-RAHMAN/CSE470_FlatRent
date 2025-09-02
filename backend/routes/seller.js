const router = require('express').Router();
const mongoose = require('mongoose');
const { authMiddleware, allowRoles } = require('../middleware/authMiddleware');
const Apartment = require('../models/Apartment');
const Favorite = require('../models/Favorite');
const Review = require('../models/Review');

router.use(authMiddleware, allowRoles('seller', 'admin'));

// My listings + quick stats
router.get('/my-apartments', async (req, res) => {
    const rows = await Apartment.find({ owner: req.user.userId }).sort({ createdAt: -1 });
    res.json(rows);
});

// My aggregated stats (views/favs/reviews per listing)
router.get('/my-stats', async (req, res) => {
    try {
        console.log('Fetching stats for user:', req.user.userId);

        // Debug: Check if collections exist and have data
        const favoriteCount = await Favorite.countDocuments();
        const reviewCount = await Review.countDocuments();
        console.log('Collection counts:', { favorites: favoriteCount, reviews: reviewCount });

        // Debug: Check if user has apartments
        const userApartmentCount = await Apartment.countDocuments({ owner: req.user.userId });
        console.log('User apartment count:', userApartmentCount);

        const list = await Apartment.aggregate([
            { $match: { owner: new mongoose.Types.ObjectId(req.user.userId) } },
            {
                $lookup: {
                    from: 'favorites',
                    localField: '_id',
                    foreignField: 'apartment',
                    as: 'fav'
                }
            },
            {
                $lookup: {
                    from: 'reviews',
                    localField: '_id',
                    foreignField: 'apartment',
                    as: 'rev'
                }
            },
            {
                $project: {
                    _id: 1,
                    title: 1,
                    createdAt: 1,
                    favorites: { $size: '$fav' },
                    reviews: { $size: '$rev' }
                }
            },
            { $sort: { createdAt: -1 } }
        ]);

        console.log('Aggregated stats result:', list);
        res.json(list);
    } catch (error) {
        console.error('Error fetching seller stats:', error);
        res.status(500).json({ message: 'Error fetching stats', error: error.message });
    }
});

module.exports = router;
