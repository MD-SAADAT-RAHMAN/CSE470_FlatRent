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
  methods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization'],
  optionsSuccessStatus: 204, // for legacy browsers
};

// 1) CORS must be before routes
app.use(cors(corsConfig));

// 2) Explicitly handle all OPTIONS preflight requests
app.options('*', cors(corsConfig));

app.use(express.json()); // Parse incoming JSON data

// Health check
app.get('/', (req, res) => res.send('FlatFinder API running!'));

// Routers (mount at clear base paths)
app.use('/api/auth', require('./routes/auth'));               // -> /api/auth/register, /api/auth/login
app.use('/api/apartments', require('./routes/apartments'));   // -> /api/apartments, /api/apartments/:id
app.use('/api/reviews', require('./routes/reviews'));         // -> /api/reviews, /api/reviews/:apartmentId
app.use('/api/favorites', require('./routes/favorites'));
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