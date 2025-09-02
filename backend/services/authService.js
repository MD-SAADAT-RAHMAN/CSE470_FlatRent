// backend/services/authService.js
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');

class AuthService {
    static signToken(user) {
        const jwtSecret = process.env.JWT_SECRET || 'fallback-jwt-secret-for-development-only';
        return jwt.sign(
            { userId: user._id.toString(), role: user.role },
            jwtSecret,
            { expiresIn: '7d' }
        );
    }

    static async checkAdminAvailability() {
        try {
            const adminCount = await User.countDocuments({ role: 'admin' });
            return { available: adminCount === 0 };
        } catch (error) {
            throw new Error('Error checking admin availability');
        }
    }

    static async registerUser(userData) {
        try {
            const { name, email, password, role } = userData;

            // Check admin availability logic
            const adminCount = await User.countDocuments({ role: 'admin' });
            let roleToSet;

            if (adminCount >= 1) {
                if (role === 'admin') {
                    throw new Error('Admin already exists');
                }
                roleToSet = role === 'seller' ? 'seller' : 'buyer';
            } else {
                roleToSet = role === 'admin' ? 'admin' : (role === 'seller' ? 'seller' : 'buyer');
            }

            // Check if email already exists
            const existingUser = await User.findOne({ email });
            if (existingUser) {
                throw new Error('Email already in use');
            }

            const user = new User({ name, email, password, role: roleToSet || 'buyer' });
            await user.save();
            const token = this.signToken(user);

            return {
                message: 'User created successfully',
                token,
                user: { _id: user._id, name: user.name, email: user.email, role: user.role },
            };
        } catch (error) {
            throw error;
        }
    }

    static async loginUser(credentials) {
        try {
            const { email, password } = credentials;

            // Find user (the model uses 'password' not 'passwordHash')
            const user = await User.findOne({ email });
            if (!user) {
                throw new Error('User not found');
            }

            // Validate password using the comparePassword method
            const isValidPassword = await user.comparePassword(password);
            if (!isValidPassword) {
                throw new Error('Invalid password');
            }

            const token = this.signToken(user);
            return {
                token,
                user: { _id: user._id, name: user.name, email: user.email, role: user.role }
            };
        } catch (error) {
            throw error;
        }
    }

    static async forgotPassword(email) {
        try {
            // Check if user exists
            const user = await User.findOne({ email });
            if (!user) {
                throw new Error('User not found');
            }

            // Generate reset token
            const resetToken = crypto.randomBytes(32).toString('hex');
            const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour from now

            // Save reset token to user
            user.resetPasswordToken = resetToken;
            user.resetPasswordExpires = resetTokenExpiry;
            await user.save();

            // For now, just return success message
            // In production, you would send an email here with the reset link
            return {
                message: 'Password reset instructions have been sent to your email',
                resetToken: resetToken, // Remove this in production
                resetLink: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password/${resetToken}`
            };
        } catch (error) {
            throw error;
        }
    }

    static async validateResetToken(token) {
        try {
            const user = await User.findOne({
                resetPasswordToken: token,
                resetPasswordExpires: { $gt: Date.now() }
            });

            if (!user) {
                throw new Error('Invalid or expired token');
            }

            return { message: 'Token is valid' };
        } catch (error) {
            throw error;
        }
    }

    static async resetPassword(token, newPassword) {
        try {
            const user = await User.findOne({
                resetPasswordToken: token,
                resetPasswordExpires: { $gt: Date.now() }
            });

            if (!user) {
                throw new Error('Invalid or expired token');
            }

            // Update password and clear reset token
            user.password = newPassword;
            user.resetPasswordToken = undefined;
            user.resetPasswordExpires = undefined;
            await user.save();

            return { message: 'Password has been reset successfully' };
        } catch (error) {
            throw error;
        }
    }
}

module.exports = AuthService;
