// backend/routes/auth.js
const express = require('express');
const AuthController = require('../controllers/authController');
const router = express.Router();

// Public: check if an admin can be created (no admin exists yet)
router.get('/admin-available', AuthController.checkAdminAvailability);

// Register
router.post('/register', AuthController.register);

// Login
router.post('/login', AuthController.login);

module.exports = router;