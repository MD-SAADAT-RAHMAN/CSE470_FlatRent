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
      status: req.user.role === 'admin' ? 'approved' : 'pending',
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
    const apartments = await Apartment.find({ visible: true, status: 'approved' }).sort({ createdAt: -1 });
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
// GET /api/apartments/trending?limit=8&minScore=0  (minScore optional)
router.get('/trending', async (req, res) => {
  try {
    const limit = Math.max(1, Math.min(50, Number(req.query.limit) || 8));
    const minScore = Number(req.query.minScore ?? 0);

    // half-life ~30d for favorites; tiny 5d recency boost for freshness
    const LAMBDA_FAV = Math.log(2) / 30;
    const LAMBDA_REC = Math.log(2) / 5;

    const rows = await Apartment.aggregate([
      /* ---------- Favorites: count + decayed weight ---------- */
      {
        $lookup: {
          from: 'favorites',
          let: { aptId: '$_id' },
          pipeline: [
            { $match: { $expr: { $eq: ['$apartment', '$$aptId'] } } },
            {
              $addFields: {
                // ageDays = (now - createdAt)/ms → days
                _ageDays: {
                  $divide: [{ $subtract: [new Date(), '$createdAt'] }, 1000 * 60 * 60 * 24]
                }
              }
            },
            {
              $project: {
                w: { $exp: { $multiply: [-LAMBDA_FAV, '$_ageDays'] } } // exp(-λ * age)
              }
            }
          ],
          as: 'fav'
        }
      },
      {
        $addFields: {
          favoritesCount: { $size: '$fav' },
          favoritesDecay: {
            $sum: '$fav.w' // decayed favorites sum
          }
        }
      },

      /* ---------- Reviews: totals, 5★, average ---------- */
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
                fiveStar: { $sum: { $cond: [{ $eq: ['$rating', 5] }, 1, 0] } },
                sumRatings: { $sum: '$rating' }
              }
            }
          ],
          as: 'rev'
        }
      },
      {
        $addFields: {
          totalReviews: { $ifNull: [{ $arrayElemAt: ['$rev.totalReviews', 0] }, 0] },
          fiveStar: { $ifNull: [{ $arrayElemAt: ['$rev.fiveStar', 0] }, 0] },
          sumRatings: { $ifNull: [{ $arrayElemAt: ['$rev.sumRatings', 0] }, 0] },
          avgRatingFromReviews: {
            $cond: [
              { $gt: [{ $ifNull: [{ $arrayElemAt: ['$rev.totalReviews', 0] }, 0] }, 0] },
              {
                $divide: [
                  { $ifNull: [{ $arrayElemAt: ['$rev.sumRatings', 0] }, 0] },
                  { $ifNull: [{ $arrayElemAt: ['$rev.totalReviews', 0] }, 1] }
                ]
              },
              0
            ]
          }
        }
      },

      /* ---------- Enforce trending rule ---------- */
      {
        $match: {
          totalReviews: { $gte: 3 },
          fiveStar: { $gte: 2 }
        }
      },

      /* ---------- Recency boost ---------- */
      {
        $addFields: {
          recencyBoost: {
            // small boost: exp(-λ * ageDays) scaled by 0.05
            $multiply: [
              0.05,
              {
                $exp: {
                  $multiply: [
                    -LAMBDA_REC,
                    { $divide: [{ $subtract: [new Date(), '$createdAt'] }, 1000 * 60 * 60 * 24] }
                  ]
                }
              }
            ]
          }
        }
      },

      /* ---------- Compose score with weights & clamps ---------- */
      {
        $addFields: {
          ratingSignal: { $multiply: ['$avgRatingFromReviews', '$totalReviews'] },

          // Clamp the contribution from viewsDecay so reload spam doesn't dominate
          viewsDecayClamped: {
            $min: [{ $ifNull: ['$viewsDecay', 0] }, 100] // cap at 100
          },

          score: {
            $add: [
              { $multiply: ['$viewsDecayClamped', 0.4] },
              { $multiply: ['$favoritesDecay', 0.4] },
              { $multiply: ['$ratingSignal', 0.2] },
              '$recencyBoost'
            ]
          }
        }
      },

      /* ---------- Optional score gate ---------- */
      ...(Number.isFinite(minScore) && minScore > 0 ? [{ $match: { score: { $gte: minScore } } }] : []),

      /* ---------- Rank & return ---------- */
      { $sort: { score: -1, updatedAt: -1 } },
      { $limit: limit },
      { $project: { fav: 0, rev: 0 } }
    ]);

    res.json(rows);
  } catch (e) {
    res.status(500).json({ message: 'Error fetching trending', error: e });
  }
});




/* ----------------- METRICS (PATCH is a different method, order doesn’t clash) ----------------- */
// PATCH /api/apartments/:id/view -> decayed views +1
router.patch('/:id/view', async (req, res) => {
  try {
    const { id } = req.params;

    // e.g., half‑life ≈ 30 days  → lambda = ln(2)/30
    const LAMBDA = Math.log(2) / 30;

    const apt = await Apartment.findById(id).select('views viewsDecay viewsUpdatedAt');
    if (!apt) return res.status(404).json({ message: 'Apartment not found' });

    const now = new Date();
    const last = apt.viewsUpdatedAt || now;
    const days = Math.max(0, (now - last) / (1000 * 60 * 60 * 24));

    const decayed = (apt.viewsDecay || 0) * Math.exp(-LAMBDA * days) + 1; // +1 view now

    apt.views = (apt.views || 0) + 1; // keep raw views if you still want it
    apt.viewsDecay = decayed;
    apt.viewsUpdatedAt = now;

    await apt.save();

    res.json({ views: apt.views, viewsDecay: apt.viewsDecay });
  } catch (e) {
    res.status(500).json({ message: 'Error incrementing view', error: e });
  }
});


/* ----------------- DYNAMIC GET AFTER static ones ----------------- */
router.get('/:id', async (req, res) => {
  try {
    const apartment = await Apartment.findById(req.params.id).populate('owner', 'name email role');
    if (!apartment) return res.status(404).json({ message: 'Apartment not found' });
    if (!apartment.visible || apartment.status !== 'approved') {
      return res.status(403).json({ message: 'Apartment not available' });
    }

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
