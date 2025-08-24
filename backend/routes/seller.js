const router = require('express').Router();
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
    const list = await Apartment.aggregate([
        { $match: { owner: req.user.userId } },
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
                title: 1, createdAt: 1, views: 1,
                favorites: { $size: '$fav' },
                reviews: { $size: '$rev' }
            }
        },
        { $sort: { createdAt: -1 } }
    ]);
    res.json(list);
});

module.exports = router;
