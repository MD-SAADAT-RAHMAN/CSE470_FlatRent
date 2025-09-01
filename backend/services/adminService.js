const Apartment = require('../models/Apartment');
const User = require('../models/User');
const Review = require('../models/Review');
const Booking = require('../models/Booking');
const Flag = require('../models/Flag');

class AdminService {
    static async getDashboardStats() {
        try {
            const [
                totalUsers,
                totalApartments,
                pendingApartments,
                totalBookings,
                totalReviews,
                flaggedItems
            ] = await Promise.all([
                User.countDocuments(),
                Apartment.countDocuments(),
                Apartment.countDocuments({ status: 'pending' }),
                Booking.countDocuments(),
                Review.countDocuments(),
                Flag.countDocuments()
            ]);

            const recentUsers = await User.find()
                .select('name email role createdAt active')
                .sort({ createdAt: -1 })
                .limit(5);

            const recentApartments = await Apartment.find()
                .populate('owner', 'name email')
                .select('title status createdAt owner')
                .sort({ createdAt: -1 })
                .limit(5);

            return {
                stats: {
                    totalUsers,
                    totalApartments,
                    pendingApartments,
                    totalBookings,
                    totalReviews,
                    flaggedItems
                },
                recentUsers,
                recentApartments
            };
        } catch (error) {
            throw error;
        }
    }

    static async approveApartment(apartmentId) {
        try {
            const apartment = await Apartment.findByIdAndUpdate(
                apartmentId,
                {
                    status: 'approved',
                    visible: true,
                    approvedAt: new Date()
                },
                { new: true, runValidators: true }
            ).populate('owner', 'name email role');

            if (!apartment) {
                throw new Error('Apartment not found');
            }

            return apartment;
        } catch (error) {
            throw error;
        }
    }

    static async rejectApartment(apartmentId, reason) {
        try {
            const apartment = await Apartment.findByIdAndUpdate(
                apartmentId,
                {
                    status: 'rejected',
                    visible: false,
                    rejectionReason: reason,
                    rejectedAt: new Date()
                },
                { new: true, runValidators: true }
            ).populate('owner', 'name email role');

            if (!apartment) {
                throw new Error('Apartment not found');
            }

            return apartment;
        } catch (error) {
            throw error;
        }
    }

    static async featureApartment(apartmentId, featured) {
        try {
            const apartment = await Apartment.findByIdAndUpdate(
                apartmentId,
                {
                    isFeatured: featured,
                    featuredAt: featured ? new Date() : null
                },
                { new: true, runValidators: true }
            ).populate('owner', 'name email role');

            if (!apartment) {
                throw new Error('Apartment not found');
            }

            return apartment;
        } catch (error) {
            throw error;
        }
    }

    static async toggleApartmentVisibility(apartmentId) {
        try {
            const apartment = await Apartment.findById(apartmentId);
            if (!apartment) {
                throw new Error('Apartment not found');
            }

            const updatedApartment = await Apartment.findByIdAndUpdate(
                apartmentId,
                { visible: !apartment.visible },
                { new: true, runValidators: true }
            ).populate('owner', 'name email role');

            return updatedApartment;
        } catch (error) {
            throw error;
        }
    }

    static async getFlaggedItems() {
        try {
            return await Flag.find()
                .populate([
                    { path: 'reporter', select: 'name email' },
                    { path: 'apartment', select: 'title location owner' },
                    { path: 'review', select: 'comment rating user' }
                ])
                .sort({ createdAt: -1 });
        } catch (error) {
            throw error;
        }
    }

    static async resolveFlag(flagId, action, adminNote) {
        try {
            const flag = await Flag.findByIdAndUpdate(
                flagId,
                {
                    status: 'resolved',
                    resolvedBy: action,
                    adminNote,
                    resolvedAt: new Date()
                },
                { new: true, runValidators: true }
            );

            if (!flag) {
                throw new Error('Flag not found');
            }

            // Take action based on resolution
            if (action === 'remove_content') {
                if (flag.apartment) {
                    await Apartment.findByIdAndUpdate(flag.apartment, { visible: false });
                }
                if (flag.review) {
                    await Review.findByIdAndUpdate(flag.review, { visible: false });
                }
            }

            return flag;
        } catch (error) {
            throw error;
        }
    }

    static async getSystemAnalytics() {
        try {
            const now = new Date();
            const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
            const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);

            const [
                monthlyUsers,
                monthlyApartments,
                monthlyBookings,
                monthlyReviews
            ] = await Promise.all([
                User.countDocuments({ createdAt: { $gte: thisMonth } }),
                Apartment.countDocuments({ createdAt: { $gte: thisMonth } }),
                Booking.countDocuments({ createdAt: { $gte: thisMonth } }),
                Review.countDocuments({ createdAt: { $gte: thisMonth } })
            ]);

            const [
                lastMonthUsers,
                lastMonthApartments,
                lastMonthBookings,
                lastMonthReviews
            ] = await Promise.all([
                User.countDocuments({ createdAt: { $gte: lastMonth, $lt: thisMonth } }),
                Apartment.countDocuments({ createdAt: { $gte: lastMonth, $lt: thisMonth } }),
                Booking.countDocuments({ createdAt: { $gte: lastMonth, $lt: thisMonth } }),
                Review.countDocuments({ createdAt: { $gte: lastMonth, $lt: thisMonth } })
            ]);

            return {
                currentMonth: {
                    users: monthlyUsers,
                    apartments: monthlyApartments,
                    bookings: monthlyBookings,
                    reviews: monthlyReviews
                },
                lastMonth: {
                    users: lastMonthUsers,
                    apartments: lastMonthApartments,
                    bookings: lastMonthBookings,
                    reviews: lastMonthReviews
                },
                growth: {
                    users: monthlyUsers - lastMonthUsers,
                    apartments: monthlyApartments - lastMonthApartments,
                    bookings: monthlyBookings - lastMonthBookings,
                    reviews: monthlyReviews - lastMonthReviews
                }
            };
        } catch (error) {
            throw error;
        }
    }
}

module.exports = AdminService;
