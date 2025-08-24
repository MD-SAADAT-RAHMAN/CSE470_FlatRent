const router = require('express').Router();
const { authMiddleware, allowRoles } = require('../middleware/authMiddleware');
const Apartment = require('../models/Apartment');
const Review = require('../models/Review');
const User = require('../models/User');
const Favorite = require('../models/Favorite');

router.use(authMiddleware, allowRoles('admin'));

// Overview metrics
router.get('/metrics', async (_req, res) => {
    const [users, apts, reviews, favs] = await Promise.all([
        User.countDocuments({}),
        Apartment.countDocuments({}),
        Review.countDocuments({}),
        Favorite.countDocuments({})
    ]);
    res.json({ users, apartments: apts, reviews, favorites: favs });
});

// Quick moderation lists
router.get('/apartments/recent', async (_req, res) => {
    const rows = await Apartment.find({}).sort({ createdAt: -1 }).limit(20);
    res.json(rows);
});

// Feature / unfeature
router.patch('/apartments/:id/feature', async (req, res) => {
    const doc = await Apartment.findByIdAndUpdate(req.params.id, { isFeatured: true }, { new: true });
    if (!doc) return res.status(404).json({ message: 'Not found' });
    res.json(doc);
});
router.patch('/apartments/:id/unfeature', async (req, res) => {
    const doc = await Apartment.findByIdAndUpdate(req.params.id, { isFeatured: false }, { new: true });
    if (!doc) return res.status(404).json({ message: 'Not found' });
    res.json(doc);
});

// Optional: ban user (soft delete)
router.patch('/users/:id/ban', async (req, res) => {
    const u = await User.findByIdAndUpdate(req.params.id, { banned: true }, { new: true });
    if (!u) return res.status(404).json({ message: 'User not found' });
    res.json(u);
});

module.exports = router;
