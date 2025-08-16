// backend/server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();


const app = express();

// Enable CORS for all origins (can restrict to specific origins in production)
app.use(cors({ origin: 'http://localhost:3000', credentials: true }));  // Adjust 'origin' for production
app.use(express.json()); // Parse incoming JSON data

// Health check
app.get('/', (req, res) => res.send('FlatFinder API running!'));

// Middleware
app.use(express.json());

// Routers (mount at clear base paths)
app.use('/api/auth', require('./routes/auth'));               // -> /api/auth/register, /api/auth/login
app.use('/api/apartments', require('./routes/apartments'));   // -> /api/apartments, /api/apartments/:id
app.use('/api/reviews', require('./routes/reviews'));         // -> /api/reviews, /api/reviews/:apartmentId

// 404 fallback (optional but useful)
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

// Centralized error handler (optional)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Server error' });
});

// MongoDB connection
const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/flatfinder';
mongoose.connect(mongoUri)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));


const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));