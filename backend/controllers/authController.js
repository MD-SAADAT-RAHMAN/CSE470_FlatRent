const AuthService = require('../services/authService');

class AuthController {
    // Check if admin can be created
    static async checkAdminAvailability(req, res) {
        try {
            const result = await AuthService.checkAdminAvailability();
            res.json(result);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }

    // User registration
    static async register(req, res) {
        try {
            const result = await AuthService.registerUser(req.body);
            res.status(201).json(result);
        } catch (error) {
            if (error.message === 'Admin already exists') {
                res.status(403).json({ message: error.message });
            } else if (error.message === 'Email already in use') {
                res.status(400).json({ message: error.message });
            } else {
                res.status(400).json({ message: 'Error registering user', error: error.message });
            }
        }
    }

    // User login
    static async login(req, res) {
        try {
            const result = await AuthService.loginUser(req.body);
            res.json(result);
        } catch (error) {
            if (error.message === 'User not found' || error.message === 'Invalid password') {
                res.status(400).json({ message: error.message });
            } else {
                res.status(500).json({ message: 'Error logging in', error: error.message });
            }
        }
    }

    // Forgot Password
    static async forgotPassword(req, res) {
        try {
            const { email } = req.body;
            if (!email) {
                return res.status(400).json({ message: 'Email is required' });
            }

            const result = await AuthService.forgotPassword(email);
            res.json(result);
        } catch (error) {
            if (error.message === 'User not found') {
                res.status(404).json({ message: error.message });
            } else {
                res.status(500).json({ message: 'Error processing forgot password request', error: error.message });
            }
        }
    }

    // Validate Reset Token
    static async validateResetToken(req, res) {
        try {
            const { token } = req.params;
            const result = await AuthService.validateResetToken(token);
            res.json(result);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    // Reset Password
    static async resetPassword(req, res) {
        try {
            const { token } = req.params;
            const { password } = req.body;

            if (!password) {
                return res.status(400).json({ message: 'Password is required' });
            }

            const result = await AuthService.resetPassword(token, password);
            res.json(result);
        } catch (error) {
            if (error.message === 'Invalid or expired token') {
                res.status(400).json({ message: error.message });
            } else {
                res.status(500).json({ message: 'Error resetting password', error: error.message });
            }
        }
    }
}

module.exports = AuthController;
