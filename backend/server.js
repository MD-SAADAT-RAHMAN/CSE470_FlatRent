// backend/server.js

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// Import the routes
const authRoutes = require('./routes/auth');

const app = express();

app.use(cors());
app.use(express.json());

// Use the auth routes (make sure '/api' prefix is added)
app.use('/api', authRoutes);

// Import and use the apartments routes
const apartmentRoutes = require('./routes/apartments');
app.use('/api', apartmentRoutes);


// app.use('/api', apartmentsRouter); // Ensure the apartments router is used with the '/api' prefix



app.get('/', (req, res) => {
  res.send('FlatFinder API running!');
});

// MongoDB connection
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error(err));

// Start the server
const PORT = process.env.PORT || 5001; // Change the port here

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
