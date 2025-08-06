// backend/routes/auth.js

const express = require('express');
const jwt = require('jsonwebtoken'); // Importing the User model , create login token
const User = require('../models/User');
const router = express.Router();

require('dotenv').config();

// Register route
router.post('/register', async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = new User({ email, password }); // Create a new user instance
        await user.save();  // Save the user to the database
        res.status(201).json({ message: 'User created successfully' });
    } catch (error) {
        res.status(400).json({ message: 'Error registering user', error });
    }
});

// Login route
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });  // Find user by email from User model
        if (!user) {
            return res.status(400).json({ message: 'User not found' });
        }
        // Compare password with the hashed password in the database
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid password' });
        }

        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );
        // Send back both token and userId
        return res.json({ token, userId: user._id });
    } catch (error) {
        res.status(500).json({ message: 'Error logging in', error });
    }
});

module.exports = router;