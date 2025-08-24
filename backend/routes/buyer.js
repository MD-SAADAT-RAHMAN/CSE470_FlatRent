// backend/routes/buyer.js
const router = require('express').Router();
const { authMiddleware, allowRoles } = require('../middleware/authMiddleware');
const Review = require('../models/Review');

router.use(authMiddleware, allowRoles('buyer','seller','admin'));

// GET /api/buyer/me/reviews  -> my own reviews (with apartment info)
router.get('/me/reviews', async (req, res) => {
  try {
    const rows = await Review.find({ user: req.user.userId })
      .populate('apartment', 'title location image rent beds baths size')
      .sort({ createdAt: -1 })
      .select('rating comment createdAt apartment');

    res.json(rows);
  } catch (e) {
    res.status(500).json({ message: 'Error fetching my reviews', error: e });
  }
});

module.exports = router;
