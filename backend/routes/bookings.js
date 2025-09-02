//  backend/routes/bookings.js
const express = require('express');
const { authMiddleware } = require('../middleware/authMiddleware');
const Apartment = require('../models/Apartment');
const Booking = require('../models/Booking');

const router = express.Router();

/** Buyer creates viewing booking request */
router.post('/viewing', authMiddleware, async (req, res) => {
  try {
    const { apartmentId, viewingDate, viewingDuration, viewingNote } = req.body;
    const BookingService = require('../services/bookingService');

    const booking = await BookingService.createViewingBooking({
      apartmentId,
      viewingDate,
      viewingDuration,
      viewingNote
    }, req.user.userId);

    res.status(201).json(booking);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

/** Buyer creates rental booking request */
router.post('/rental', authMiddleware, async (req, res) => {
  try {
    const { apartmentId, unitNumber, moveInDate, leaseDuration, depositAmount, monthlyRent, rentalNote } = req.body;
    const BookingService = require('../services/bookingService');

    const booking = await BookingService.createRentalBooking({
      apartmentId,
      unitNumber,
      moveInDate,
      leaseDuration,
      depositAmount,
      monthlyRent,
      rentalNote
    }, req.user.userId);

    res.status(201).json(booking);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

/** Legacy booking endpoint for backward compatibility */
router.post('/', authMiddleware, async (req, res) => {
  try {
    const BookingService = require('../services/bookingService');
    const booking = await BookingService.createBooking(req.body, req.user.userId);
    res.status(201).json(booking);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

/** Buyer: my viewing bookings */
router.get('/viewing/mine', authMiddleware, async (req, res) => {
  try {
    const BookingService = require('../services/bookingService');
    const bookings = await BookingService.getUserViewingBookings(req.user.userId);
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/** Buyer: my rental bookings */
router.get('/rental/mine', authMiddleware, async (req, res) => {
  try {
    const BookingService = require('../services/bookingService');
    const bookings = await BookingService.getUserRentalBookings(req.user.userId);
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/** Buyer: all my bookings (both types) */
router.get('/mine', authMiddleware, async (req, res) => {
  try {
    const BookingService = require('../services/bookingService');
    const bookings = await BookingService.getUserBookings(req.user.userId);
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/** Seller: viewing requests for my apartments */
router.get('/viewing/incoming', authMiddleware, async (req, res) => {
  try {
    const BookingService = require('../services/bookingService');
    const bookings = await BookingService.getOwnerViewingRequests(req.user.userId);
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/** Seller: rental applications for my apartments */
router.get('/rental/incoming', authMiddleware, async (req, res) => {
  try {
    const BookingService = require('../services/bookingService');
    const bookings = await BookingService.getOwnerRentalApplications(req.user.userId);
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/** Seller: all requests for my apartments (both types) */
router.get('/incoming', authMiddleware, async (req, res) => {
  try {
    const BookingService = require('../services/bookingService');
    const bookings = await BookingService.getOwnerBookings(req.user.userId);
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/** Get booking confirmation details */
router.get('/:id/confirmation', authMiddleware, async (req, res) => {
  try {
    const BookingService = require('../services/bookingService');
    const booking = await BookingService.getBookingById(req.params.id, req.user.userId, req.user.role);
    res.json(booking);
  } catch (error) {
    console.error('Error fetching booking confirmation:', error);
    res.status(500).json({ message: 'Error fetching booking confirmation', error: error.message });
  }
});

/** Seller approves/declines booking */
router.patch('/:id', authMiddleware, async (req, res) => {
  try {
    const { status } = req.body; // 'approved' | 'declined'
    const BookingService = require('../services/bookingService');
    const booking = await BookingService.updateBookingStatus(req.params.id, status, req.user.userId, req.user.role);
    res.json(booking);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

/** Buyer cancels booking (if pending/approved) */
router.post('/:id/cancel', authMiddleware, async (req, res) => {
  try {
    const BookingService = require('../services/bookingService');
    const booking = await BookingService.cancelBooking(req.params.id, req.user.userId, req.user.role);
    res.json(booking);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

/** Seller hard-deletes a booking (declined ones) */
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const BookingService = require('../services/bookingService');
    const result = await BookingService.hardDeleteBooking(req.params.id, req.user.userId, req.user.role);
    res.json(result);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
