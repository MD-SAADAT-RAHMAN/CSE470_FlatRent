//  backend/routes/bookings.js
const express = require('express');
const { authMiddleware } = require('../middleware/authMiddleware');
const Apartment = require('../models/Apartment');
const Booking = require('../models/Booking');

const router = express.Router();

/** Buyer creates booking request */
router.post('/', authMiddleware, async (req, res) => {
  const { apartmentId, startsAt, note } = req.body;
  const apt = await Apartment.findById(apartmentId).select('owner');
  if (!apt) return res.status(404).json({ message: 'Apartment not found' });

  const bk = await Booking.create({
    apartment: apartmentId,
    buyer: req.user.userId,
    seller: apt.owner,
    startsAt: new Date(startsAt),
    note
  });

  res.status(201).json(bk);
});

/** Buyer: my bookings */
router.get('/mine', authMiddleware, async (req, res) => {
  const rows = await Booking.find({ buyer: req.user.userId })
    .populate('apartment', 'title image location')
    .sort({ startsAt: -1 });
  res.json(rows);
});

/** Seller: requests for my apartments */
router.get('/incoming', authMiddleware, async (req, res) => {
  const rows = await Booking.find({ seller: req.user.userId })
    .populate('apartment', 'title image location rent')
    .populate('buyer', 'name email')
    .sort({ createdAt: -1 });
  res.json(rows);
});

/** Get booking confirmation details */
router.get('/:id/confirmation', authMiddleware, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('apartment', 'title location rent beds baths image owner')
      .populate('buyer', 'name email phone')
      .populate('seller', 'name email phone');

    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    const buyerId = booking.buyer?._id?.toString?.() || booking.buyer.toString();
    const sellerId = booking.seller?._id?.toString?.() || booking.seller.toString();

    const isBuyer = buyerId === req.user.userId;
    const isSeller = sellerId === req.user.userId;
    const isAdmin = req.user.role === 'admin';

    if (!isBuyer && !isSeller && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to view this booking' });
    }

    res.json(booking);
  } catch (error) {
    console.error('Error fetching booking confirmation:', error);
    res.status(500).json({ message: 'Error fetching booking confirmation', error: error.message });
  }
});

/** Seller approves/declines */
router.patch('/:id', authMiddleware, async (req, res) => {
  const { status } = req.body; // 'approved' | 'declined'
  const bk = await Booking.findById(req.params.id);
  if (!bk) return res.status(404).json({ message: 'Not found' });
  if (bk.seller.toString() !== req.user.userId && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Forbidden' });
  }
  bk.status = status;
  await bk.save();
  res.json(bk);
});

/** Buyer cancels (if pending/approved) */
router.post('/:id/cancel', authMiddleware, async (req, res) => {
  const bk = await Booking.findById(req.params.id);
  if (!bk) return res.status(404).json({ message: 'Not found' });
  if (bk.buyer.toString() !== req.user.userId) return res.status(403).json({ message: 'Forbidden' });
  bk.status = 'canceled';
  await bk.save();
  res.json(bk);
});

module.exports = router;
