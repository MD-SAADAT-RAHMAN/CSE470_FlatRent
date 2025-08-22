// backend/routes/apartments.js
const express = require('express');
const Apartment = require('../models/Apartment');
const Review = require('../models/Review');
const { authMiddleware, allowRoles } = require('../middleware/authMiddleware');

const router = express.Router();

/* ----------------- CREATE (seller/admin) ----------------- */
router.post('/', authMiddleware, allowRoles('seller', 'admin'), async (req, res) => {
  const { title, location, rent, beds, baths, size, image } = req.body;
  if (!title || !location || !rent || !beds || !baths || !size) {
    return res.status(400).json({ message: 'Missing required fields' });
  }
  try {
    const apt = await Apartment.create({
      title, location, rent, beds, baths, size, image,
      owner: req.user.userId,
    });
    const populated = await apt.populate('owner', 'name email role');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Error creating apartment', error });
  }
});

/* ----------------- READ: list all ----------------- */
router.get('/', async (_req, res) => {
  try {
    const apartments = await Apartment.find().sort({ createdAt: -1 });
    res.json(apartments);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching apartments', error });
  }
});

/* ----------------- STATIC GET ROUTES (must be BEFORE /:id) ----------------- */
router.get('/featured', async (req, res) => {
  try {
    const limit = Math.max(1, Math.min(50, Number(req.query.limit) || 8));
    const rows = await Apartment.find({ isFeatured: true })
      .sort({ updatedAt: -1 })
      .limit(limit);
    res.json(rows);
  } catch (e) {
    res.status(500).json({ message: 'Error fetching featured', error: e });
  }
});

// GET /api/apartments/trending?limit=8&minScore=0 (optional)
router.get('/trending', async (req, res) => {
  try {
    const limit    = Math.max(1, Math.min(50, Number(req.query.limit) || 8));
    const minScore = Number(req.query.minScore ?? 0); // optional query param

    const rows = await Apartment.aggregate([
      /* ---- Favorites count (for engagement) ---- */
      {
        $lookup: {
          from: 'favorites',
          let: { aptId: '$_id' },
          pipeline: [
            { $match: { $expr: { $eq: ['$apartment', '$$aptId'] } } },
            { $count: 'cnt' }
          ],
          as: 'fav'
        }
      },

      /* ---- Review stats (total, five-star, sum of ratings) ---- */
      {
        $lookup: {
          from: 'reviews',
          let: { aptId: '$_id' },
          pipeline: [
            { $match: { $expr: { $eq: ['$apartment', '$$aptId'] } } },
            {
              $group: {
                _id: '$apartment',
                totalReviews: { $sum: 1 },
                fiveStar:     { $sum: { $cond: [{ $eq: ['$rating', 5] }, 1, 0] } },
                sumRatings:   { $sum: '$rating' },
              }
            }
          ],
          as: 'rev'
        }
      },

      /* ---- Flatten lookups & derive fields ---- */
      {
        $addFields: {
          favoritesCount: { $ifNull: [{ $arrayElemAt: ['$fav.cnt', 0] }, 0] },

          totalReviews: { $ifNull: [{ $arrayElemAt: ['$rev.totalReviews', 0] }, 0] },
          fiveStar:     { $ifNull: [{ $arrayElemAt: ['$rev.fiveStar', 0] }, 0] },
          sumRatings:   { $ifNull: [{ $arrayElemAt: ['$rev.sumRatings', 0] }, 0] },

          avgRatingFromReviews: {
            $cond: [
              { $gt: [{ $ifNull: [{ $arrayElemAt: ['$rev.totalReviews', 0] }, 0] }, 0] },
              { $divide: [
                  { $ifNull: [{ $arrayElemAt: ['$rev.sumRatings', 0] }, 0] },
                  { $ifNull: [{ $arrayElemAt: ['$rev.totalReviews', 0] }, 1] }
                ]
              },
              0
            ]
          }
        }
      },

      /* ---- Only keep apartments that meet your rule ---- */
      {
        $match: {
          totalReviews: { $gte: 3 },
          fiveStar:     { $gte: 2 },
        }
      },

      /* ---- Compose score (views + favorites + rating signal) ---- */
      {
        $addFields: {
          ratingSignal: { $multiply: ['$avgRatingFromReviews', '$totalReviews'] },
          score: {
            $add: [
              { $multiply: [{ $ifNull: ['$views', 0] }, 0.5] },
              { $multiply: ['$favoritesCount', 0.3] },
              { $multiply: ['$ratingSignal', 0.2] },
            ]
          }
        }
      },

      /* ---- Optional minScore gate ---- */
      ...(Number.isFinite(minScore) && minScore > 0 ? [{ $match: { score: { $gte: minScore } } }] : []),

      { $sort: { score: -1, updatedAt: -1 } },
      { $limit: limit },

      /* ---- Hide temp arrays ---- */
      { $project: { fav: 0, rev: 0 } }
    ]);

    res.json(rows);
  } catch (e) {
    res.status(500).json({ message: 'Error fetching trending', error: e });
  }
});



/* ----------------- METRICS (PATCH is a different method, order doesn’t clash) ----------------- */
router.patch('/:id/view', async (req, res) => {
  try {
    const { id } = req.params;
    const doc = await Apartment.findByIdAndUpdate(
      id, { $inc: { views: 1 } }, { new: true, select: 'views' }
    );
    if (!doc) return res.status(404).json({ message: 'Apartment not found' });
    res.json({ views: doc.views });
  } catch (e) {
    res.status(500).json({ message: 'Error incrementing view', error: e });
  }
});

/* ----------------- DYNAMIC GET AFTER static ones ----------------- */
router.get('/:id', async (req, res) => {
  try {
    const apartment = await Apartment.findById(req.params.id).populate('owner', 'name email role');
    if (!apartment) return res.status(404).json({ message: 'Apartment not found' });

    const reviews = await Review.find({ apartment: req.params.id }).populate('user', 'name');
    res.json({ apartment, reviews });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching apartment', error });
  }
});

/* ----------------- DELETE ----------------- */
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const apt = await Apartment.findById(req.params.id).select('owner');
    if (!apt) return res.status(404).json({ message: 'Apartment not found' });

    const isOwner = apt.owner?.toString() === req.user.userId;
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) return res.status(403).json({ message: 'Forbidden: not owner/admin' });

    await apt.deleteOne();
    res.json({ message: 'Apartment deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting apartment', error });
  }
});

module.exports = router;
