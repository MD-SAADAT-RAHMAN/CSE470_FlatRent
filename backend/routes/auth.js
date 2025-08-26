// backend/routes/auth.js

const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const router = express.Router();

require('dotenv').config();

const signToken = (user) =>
    jwt.sign({ userId: user._id.toString(), role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });

// Register
router.post('/register', async (req, res) => {
    const { name, email, password, role } = req.body;
    const adminCount = await User.countDocuments({ role: 'admin' });
    // Allow admin only if none exists yet
    let roleToSet = role;
    if (adminCount >= 1) {
        // lock to non-admin after one admin exists
        if (role === 'admin') {
            const exists = await User.exists({ role: 'admin' });
            if (exists) return res.status(403).json({ message: 'Admin already exists' });
        }
        roleToSet = role === 'seller' ? 'seller' : 'buyer';
    } else {
        // first admin allowed
        roleToSet = role === 'admin' ? 'admin' : (role === 'seller' ? 'seller' : 'buyer');
    }
    try {
        // Check if the email already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'Email already in use' });
        }

        const user = new User({ name, email, role: role || 'buyer' });

        // Handle password hash setup
        if (typeof user.setPassword === 'function') {
            await user.setPassword(password);  // Option A (helper)
        } else {
            user.password = password;  // Option B (virtual + pre-save)
        }

        await user.save();
        const token = signToken(user);

        res.status(201).json({
            message: 'User created successfully',
            token,
            user: { _id: user._id, name: user.name, email: user.email, role: user.role },
        });
    } catch (error) {
        console.error("Registration error: ", error);
        res.status(400).json({ message: 'Error registering user', error });
    }
});

// Login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        // If your model uses select:false on passwordHash, this ensures it’s loaded.
        const user = await User.findOne({ email }).select('+passwordHash');
        if (!user) return res.status(400).json({ message: 'User not found' });

        // Support either compare method name:
        let ok = false;
        if (typeof user.validatePassword === 'function') {
            ok = await user.validatePassword(password);  // Option A (helper)
        } else if (typeof user.comparePassword === 'function') {
            ok = await user.comparePassword(password);   // Option B (virtual/hook)
        }
        if (!ok) return res.status(400).json({ message: 'Invalid password' });

        const token = signToken(user);
        return res.json({
            token,
            user: { _id: user._id, name: user.name, email: user.email, role: user.role }
        });
    } catch (error) {
        res.status(500).json({ message: 'Error logging in', error });
    }
});

module.exports = router;