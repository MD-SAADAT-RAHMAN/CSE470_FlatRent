const jwt = require('jsonwebtoken');
const User = require('../models/User');

class AuthService {
    static signToken(user) {
        return jwt.sign(
            { userId: user._id.toString(), role: user.role },
            process.env.JWT_SECRET,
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
}

module.exports = AuthService;
