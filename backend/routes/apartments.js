// backend/routes/apartments.js

const express = require('express');
const Apartment = require('../models/Apartment');
const { authMiddleware, allowRoles } = require('../middleware/authMiddleware');  // Import both functions correctly
const Review = require('../models/Review');

const router = express.Router();

// POST /api/apartments (Only accessible by seller or admin)
router.post('/', authMiddleware, allowRoles('seller', 'admin'), async (req, res) => {
  const { title, location, rent, beds, baths, size, image } = req.body;

  if (!title || !location || !rent || !beds || !baths || !size) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {
    const apt = await Apartment.create({
      title, location, rent, beds, baths, size, image,
      owner: req.user.userId, // enforce owner server-side
    });

    const populated = await apt.populate('owner', 'name email role');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Error creating apartment', error });
  }
});

// GET all apartments
router.get('/', async (req, res) => {
  try {
    const apartments = await Apartment.find();
    res.json(apartments);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching apartments', error });
  }
});

// GET a specific apartment by ID and reviews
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

// DELETE /api/apartments/:id (owner or admin only)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const apt = await Apartment.findById(req.params.id).select('owner');
    if (!apt) return res.status(404).json({ message: 'Apartment not found' });

    const isOwner = apt.owner?.toString() === req.user.userId;  // Check if the user is the owner
    const isAdmin = req.user.role === 'admin';  // Check if the user is an admin

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Forbidden: Only owner or admin can delete this apartment' });
    }

    await apt.deleteOne();
    res.json({ message: 'Apartment deleted successfully' });

  } catch (error) {
    res.status(500).json({ message: 'Error deleting apartment', error });
  }
});



module.exports = router;
