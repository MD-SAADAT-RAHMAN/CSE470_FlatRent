// backend/routes/favorites.js
const express = require('express');
const Favorite = require('../models/Favorite');
const Apartment = require('../models/Apartment');
const { authMiddleware, allowRoles } = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * POST /api/favorites/:apartmentId  -> favorite (idempotent)
 */
router.post('/:apartmentId', authMiddleware, async (req, res) => {
    try {
        const { apartmentId } = req.params;
        // ensure apartment exists (optional but nicer errors)
        const apt = await Apartment.findById(apartmentId).select('_id');
        if (!apt) return res.status(404).json({ message: 'Apartment not found' });

        const doc = await Favorite.findOneAndUpdate(
            { user: req.user.userId, apartment: apartmentId },
            { $setOnInsert: { user: req.user.userId, apartment: apartmentId } },
            { upsert: true, new: true }
        );
        res.status(201).json(doc);
    } catch (e) {
        // duplicate is OK due to idempotent upsert; any other error return 400
        res.status(400).json({ message: 'Could not favorite', error: e });
    }
});

/**
 * DELETE /api/favorites/:apartmentId  -> unfavorite
 */
router.delete('/:apartmentId', authMiddleware, async (req, res) => {
    try {
        const { apartmentId } = req.params;
        await Favorite.findOneAndDelete({ user: req.user.userId, apartment: apartmentId });
        res.json({ message: 'Unfavorited' });
    } catch (e) {
        res.status(400).json({ message: 'Could not unfavorite', error: e });
    }
});

/**
 * GET /api/favorites                  -> my favorites (list apartments)
 */
router.get('/', authMiddleware, async (req, res) => {
    try {
        const rows = await Favorite.find({ user: req.user.userId })
            .populate('apartment', 'title location rent beds baths size image owner status visible availableRentalUnits viewingSlots')
            .sort({ createdAt: -1 });

        // Return only apartments (filter out nulls if any deleted)
        const apartments = rows
            .filter(r => r.apartment)
            .map(r => r.apartment);

        res.json(apartments);
    } catch (error) {
        console.error('Error in favorites route:', error);
        res.status(500).json({ message: 'Error fetching favorites', error: error.message });
    }
});

/**
 * GET /api/favorites/check/:apartmentId -> { favorited: boolean }
 */
router.get('/check/:apartmentId', authMiddleware, async (req, res) => {
    const { apartmentId } = req.params;
    const exists = await Favorite.exists({ user: req.user.userId, apartment: apartmentId });
    res.json({ favorited: !!exists });
});


// backend/routes/favorites.js (append)
router.get('/count/:apartmentId', async (req, res) => {
    const { apartmentId } = req.params;
    const n = await Favorite.countDocuments({ apartment: apartmentId });
    res.json({ count: n });
});



/**
 * GET /api/favorites/likers/:apartmentId
 * owner or admin can see the list of users who favorited this apartment
 */
router.get('/likers/:apartmentId', authMiddleware, async (req, res) => {
    const { apartmentId } = req.params;

    const apt = await Apartment.findById(apartmentId).select('owner');
    if (!apt) return res.status(404).json({ message: 'Apartment not found' });

    const isOwner = apt.owner?.toString() === req.user.userId;
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
        return res.status(403).json({ message: 'Forbidden: only owner/admin can view likers' });
    }

    const likers = await Favorite.find({ apartment: apartmentId })
        .populate('user', 'name email role')
        .sort({ createdAt: -1 });

    res.json(likers.map(x => x.user));
});

module.exports = router;
