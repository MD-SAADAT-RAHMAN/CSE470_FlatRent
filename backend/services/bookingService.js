const Booking = require('../models/Booking');
const Apartment = require('../models/Apartment');

class BookingService {
    static async createBooking(bookingData, userId) {
        try {
            const { apartmentId, startDate, endDate, message } = bookingData;

            // Check if apartment exists and is available
            const apartment = await Apartment.findById(apartmentId);
            if (!apartment) {
                throw new Error('Apartment not found');
            }

            if (apartment.status !== 'approved') {
                throw new Error('Apartment is not available for booking');
            }

            if (apartment.unitsAvailable <= 0) {
                throw new Error('No units available for this apartment');
            }

            // Check if user is not booking their own apartment
            if (apartment.owner.toString() === userId) {
                throw new Error('Cannot book your own apartment');
            }

            // Check for conflicting bookings
            const conflictingBooking = await Booking.findOne({
                apartment: apartmentId,
                status: { $in: ['pending', 'confirmed'] },
                $or: [
                    {
                        startDate: { $lte: new Date(endDate) },
                        endDate: { $gte: new Date(startDate) }
                    }
                ]
            });

            if (conflictingBooking) {
                throw new Error('Apartment is not available for the selected dates');
            }

            const booking = await Booking.create({
                apartment: apartmentId,
                user: userId,
                startDate: new Date(startDate),
                endDate: new Date(endDate),
                message,
                status: 'pending'
            });

            return await booking.populate([
                { path: 'apartment', select: 'title location rent image owner' },
                { path: 'user', select: 'name email' }
            ]);
        } catch (error) {
            throw error;
        }
    }

    static async getUserBookings(userId) {
        try {
            return await Booking.find({ user: userId })
                .populate('apartment', 'title location rent image')
                .sort({ createdAt: -1 });
        } catch (error) {
            throw error;
        }
    }

    static async getOwnerBookings(ownerId) {
        try {
            return await Booking.find()
                .populate([
                    { path: 'apartment', match: { owner: ownerId } },
                    { path: 'user', select: 'name email' }
                ])
                .sort({ createdAt: -1 });
        } catch (error) {
            throw error;
        }
    }

    static async getBookingById(bookingId, userId, userRole) {
        try {
            const booking = await Booking.findById(bookingId)
                .populate([
                    { path: 'apartment', select: 'title location rent image owner' },
                    { path: 'user', select: 'name email' }
                ]);

            if (!booking) {
                throw new Error('Booking not found');
            }

            // Check if user can view this booking
            const canView =
                booking.user._id.toString() === userId ||
                booking.apartment.owner.toString() === userId ||
                userRole === 'admin';

            if (!canView) {
                throw new Error('Not authorized to view this booking');
            }

            return booking;
        } catch (error) {
            throw error;
        }
    }

    static async updateBookingStatus(bookingId, status, userId, userRole) {
        try {
            const booking = await Booking.findById(bookingId)
                .populate('apartment', 'owner');

            if (!booking) {
                throw new Error('Booking not found');
            }

            // Check if user can update this booking
            const canUpdate =
                booking.apartment.owner.toString() === userId ||
                userRole === 'admin';

            if (!canUpdate) {
                throw new Error('Not authorized to update this booking');
            }

            // Validate status transition
            const validTransitions = {
                'pending': ['confirmed', 'rejected'],
                'confirmed': ['completed', 'cancelled'],
                'rejected': [],
                'completed': [],
                'cancelled': []
            };

            if (!validTransitions[booking.status].includes(status)) {
                throw new Error(`Invalid status transition from ${booking.status} to ${status}`);
            }

            const updatedBooking = await Booking.findByIdAndUpdate(
                bookingId,
                { status },
                { new: true, runValidators: true }
            ).populate([
                { path: 'apartment', select: 'title location rent image owner' },
                { path: 'user', select: 'name email' }
            ]);

            return updatedBooking;
        } catch (error) {
            throw error;
        }
    }

    static async cancelBooking(bookingId, userId, userRole) {
        try {
            const booking = await Booking.findById(bookingId)
                .populate('apartment', 'owner');

            if (!booking) {
                throw new Error('Booking not found');
            }

            // Check if user can cancel this booking
            const canCancel =
                booking.user._id.toString() === userId ||
                booking.apartment.owner.toString() === userId ||
                userRole === 'admin';

            if (!canCancel) {
                throw new Error('Not authorized to cancel this booking');
            }

            // Only allow cancellation of pending or confirmed bookings
            if (!['pending', 'confirmed'].includes(booking.status)) {
                throw new Error('Cannot cancel a booking with this status');
            }

            const updatedBooking = await Booking.findByIdAndUpdate(
                bookingId,
                { status: 'cancelled' },
                { new: true, runValidators: true }
            ).populate([
                { path: 'apartment', select: 'title location rent image owner' },
                { path: 'user', select: 'name email' }
            ]);

            return updatedBooking;
        } catch (error) {
            throw error;
        }
    }

    static async getAllBookings(userRole) {
        try {
            if (userRole !== 'admin') {
                throw new Error('Only admins can view all bookings');
            }

            return await Booking.find()
                .populate([
                    { path: 'apartment', select: 'title location rent image owner' },
                    { path: 'user', select: 'name email' }
                ])
                .sort({ createdAt: -1 });
        } catch (error) {
            throw error;
        }
    }
}

module.exports = BookingService;
