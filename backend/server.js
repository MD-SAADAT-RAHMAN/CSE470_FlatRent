// backend/server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();


const app = express();

const allowedOrigin = 'http://localhost:3000';

const corsConfig = {
  origin: allowedOrigin,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 204, // for legacy browsers
};

// 1) CORS must be before routes
app.use(cors(corsConfig));

// 2) Explicitly handle all OPTIONS preflight requests
app.options('*', cors(corsConfig));

app.use(express.json()); // Parse incoming JSON data

// Health check
app.get('/', (req, res) => res.send('FlatFinder API running!'));

// Debug route to test apartment controller
app.get('/debug/apartments', async (req, res) => {
  try {
    const Apartment = require('./models/Apartment');
    const count = await Apartment.countDocuments();
    res.json({
      message: 'Debug: Apartment model working',
      totalApartments: count,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Debug route error:', error);
    res.status(500).json({
      message: 'Debug: Error in apartment model',
      error: error.message,
      stack: error.stack
    });
  }
});

// Debug route to test specific apartment
app.get('/debug/apartment/:id', async (req, res) => {
  try {
    const Apartment = require('./models/Apartment');
    const apartment = await Apartment.findById(req.params.id);
    if (!apartment) {
      return res.status(404).json({ message: 'Apartment not found in database' });
    }
    res.json({
      message: 'Debug: Apartment found',
      apartment: {
        id: apartment._id,
        title: apartment.title,
        status: apartment.status,
        visible: apartment.visible,
        owner: apartment.owner
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Debug apartment route error:', error);
    res.status(500).json({
      message: 'Debug: Error finding apartment',
      error: error.message
    });
  }
});

// Debug route to test all apartments
app.get('/debug/all-apartments', async (req, res) => {
  try {
    const Apartment = require('./models/Apartment');
    const apartments = await Apartment.find().select('_id title status visible owner createdAt').limit(10);
    res.json({
      message: 'Debug: All apartments sample',
      count: apartments.length,
      apartments: apartments,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Debug all apartments route error:', error);
    res.status(500).json({
      message: 'Debug: Error fetching all apartments',
      error: error.message
    });
  }
});

// Routers (mount at clear base paths)
app.use('/api/auth', require('./routes/auth'));               // -> /api/auth/register, /api/auth/login
app.use('/api/apartments', require('./routes/apartments'));   // -> /api/apartments, /api/apartments/:id
app.use('/api/reviews', require('./routes/reviews'));         // -> /api/reviews, /api/reviews/:apartmentId
app.use('/api/favorites', require('./routes/favorites'));
app.use('/api/bookings', require('./routes/bookings')); // NEW: Enhanced booking system
app.use('/api/admin', require('./routes/admin'));
app.use('/api/seller', require('./routes/seller'));
app.use('/api/buyer', require('./routes/buyer'));

app.use('/api/messages', require('./routes/messages')); // -> /api/messages/threads, /api/messages/threads/:threadId/messages
app.use('/api/bookings', require('./routes/bookings')); // -> /api/bookings, /api/bookings/mine, /api/bookings/incoming


// 404 fallback (optional but useful)
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

// Centralized error handler (optional)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Server error' });
});

// MongoDB connection
const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/flatfinder';
mongoose.connect(mongoUri)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));


const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));