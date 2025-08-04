// backend/models/Apartment.js
const mongoose = require('mongoose');

// Define the schema for the apartments
const apartmentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  location: {
    type: String,
    required: true,
  },
  rent: {
    type: String,
    required: true,
  },
  beds: {
    type: Number,
    required: true,
  },
  baths: {
    type: Number,
    required: true,
  },
  size: {
    type: String,
    required: true,
  },
  image: {
    type: String,
    required: false, // Image is optional
  },
}, {
  timestamps: true,  // Automatically adds createdAt and updatedAt fields
});

// Create and export the model
const Apartment = mongoose.model('Apartment', apartmentSchema);
module.exports = Apartment;
