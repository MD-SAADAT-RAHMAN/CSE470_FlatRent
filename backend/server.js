// backend/server.js

const express = require('express'); // Importing express to create the server
const mongoose = require('mongoose'); // Importing mongoose to connect to MongoDB
const cors = require('cors'); // Importing cors for Cross-Origin Resource Sharing
require('dotenv').config(); // Load environment variables from .env file ---- database secrets from a .env

// Import the routes from auth.js
const authRoutes = require('./routes/auth');

// Create an instance of express the real web server
const app = express();
// Middleware setup
app.use(cors()); // Enable CORS for all routes 
app.use(express.json()); // Parse JSON bodies for incoming requests like from a POST request

// Use the auth routes (make sure '/api' prefix is added) just to keep the API organized
app.use('/api', authRoutes);

// Import and use the apartments routes
const apartmentRoutes = require('./routes/apartments');
app.use('/api', apartmentRoutes);


// test route to check if the server is running
app.get('/', (req, res) => {
  res.send('FlatFinder API running!');
});

// Import and use the reviews routes
const reviewsRouter = require('./routes/reviews');
app.use('/api/reviews', reviewsRouter);


// MongoDB connection with backend 
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error(err));

// Start the server
const PORT = process.env.PORT || 5001;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`)); // shows which port server is running on
