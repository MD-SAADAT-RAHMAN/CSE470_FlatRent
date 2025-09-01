const User = require('../models/User');

class UserService {
    static async getAllUsers() {
        try {
            return await User.find().select('-password').sort({ createdAt: -1 });
        } catch (error) {
            throw error;
        }
    }

    static async getUserById(userId) {
        try {
            const user = await User.findById(userId).select('-password');
            if (!user) {
                throw new Error('User not found');
            }
            return user;
        } catch (error) {
            throw error;
        }
    }

    static async updateUser(userId, updateData, currentUserId, currentUserRole) {
        try {
            // Check if user is updating their own profile or is admin
            if (userId !== currentUserId && currentUserRole !== 'admin') {
                throw new Error('Not authorized to update this user');
            }

            const updatedUser = await User.findByIdAndUpdate(
                userId,
                updateData,
                { new: true, runValidators: true }
            ).select('-password');

            if (!updatedUser) {
                throw new Error('User not found');
            }

            return updatedUser;
        } catch (error) {
            throw error;
        }
    }

    static async deleteUser(userId, currentUserId, currentUserRole) {
        try {
            // Check if user is deleting their own profile or is admin
            if (userId !== currentUserId && currentUserRole !== 'admin') {
                throw new Error('Not authorized to delete this user');
            }

            const user = await User.findByIdAndDelete(userId);
            if (!user) {
                throw new Error('User not found');
            }

            return { message: 'User deleted successfully' };
        } catch (error) {
            throw error;
        }
    }

    static async deactivateUser(userId, currentUserRole) {
        try {
            if (currentUserRole !== 'admin') {
                throw new Error('Only admins can deactivate users');
            }

            const user = await User.findByIdAndUpdate(
                userId,
                { active: false },
                { new: true }
            ).select('-password');

            if (!user) {
                throw new Error('User not found');
            }

            return user;
        } catch (error) {
            throw error;
        }
    }

    static async activateUser(userId, currentUserRole) {
        try {
            if (currentUserRole !== 'admin') {
                throw new Error('Only admins can activate users');
            }

            const user = await User.findByIdAndUpdate(
                userId,
                { active: true },
                { new: true }
            ).select('-password');

            if (!user) {
                throw new Error('User not found');
            }

            return user;
        } catch (error) {
            throw error;
        }
    }

    static async changeUserRole(userId, newRole, currentUserRole) {
        try {
            if (currentUserRole !== 'admin') {
                throw new Error('Only admins can change user roles');
            }

            // Prevent changing admin role if it's the only admin
            if (newRole !== 'admin') {
                const user = await User.findById(userId);
                if (user.role === 'admin') {
                    const adminCount = await User.countDocuments({ role: 'admin' });
                    if (adminCount <= 1) {
                        throw new Error('Cannot remove the only admin user');
                    }
                }
            }

            const updatedUser = await User.findByIdAndUpdate(
                userId,
                { role: newRole },
                { new: true, runValidators: true }
            ).select('-password');

            if (!updatedUser) {
                throw new Error('User not found');
            }

            return updatedUser;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = UserService;
