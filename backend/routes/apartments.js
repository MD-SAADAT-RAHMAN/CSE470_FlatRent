// backend/routes/apartments.js
const express = require('express');
const Apartment = require('../models/Apartment');
const router = express.Router();

// GET all apartments
router.get('/apartments', async (req, res) => {
  try {
    const apartments = await Apartment.find();
    res.json(apartments);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching apartments', error });
  }
});

// GET one apartment by ID
router.get('/apartments/:id', async (req, res) => {
  try {
    const apartment = await Apartment.findById(req.params.id);  // Fetch apartment by ID
    // Check if apartment exists
    if (!apartment) {
      return res.status(404).json({ message: 'Apartment not found' });
    }
    res.json(apartment); // Return the found apartment
  } catch (error) {
    res.status(500).json({ message: 'Error fetching apartment', error }); // Handle errors
  }
});

// **POST** Add a new apartment from the add apartment form
// This route allows users to add a new apartment listing
router.post('/apartments', async (req, res) => {
  const { title, location, rent, beds, baths, size, image } = req.body;
  // You can add authentication/authorization here if needed!

  // Check for all required fields
  if (!title || !location || !rent || !beds || !baths || !size || !image) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  // Create a new apartment instance and save it to the database
  try {
    const newApartment = new Apartment({ title, location, rent, beds, baths, size, image });
    await newApartment.save();
    res.status(201).json(newApartment);
  } catch (error) {
    res.status(500).json({ message: 'Error creating apartment', error });
  }
});

// DELETE an apartment by ID
router.delete('/apartments/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Apartment.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: 'Apartment not found' });
    }
    res.json({ message: 'Apartment deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting apartment', error });
  }
});

module.exports = router;
