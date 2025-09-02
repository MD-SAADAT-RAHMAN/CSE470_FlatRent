const Booking = require('../models/Booking');
const Apartment = require('../models/Apartment');

class BookingService {
    // Create viewing booking
    static async createViewingBooking(bookingData, userId) {
        try {
            const { apartmentId, viewingDate, viewingDuration, viewingNote } = bookingData;

            // Check if apartment exists and is available
            const apartment = await Apartment.findById(apartmentId);
            if (!apartment) {
                throw new Error('Apartment not found');
            }

            if (apartment.status !== 'approved') {
                throw new Error('Apartment is not available for viewing');
            }

            if (apartment.viewingSlots <= 0) {
                throw new Error('No viewing slots available for this apartment');
            }

            // Check if user is not booking their own apartment
            if (apartment.owner.toString() === userId) {
                throw new Error('Cannot book viewing for your own apartment');
            }

            // Check for conflicting viewing bookings on the same date
            const conflictingViewing = await Booking.findOne({
                apartment: apartmentId,
                bookingType: 'viewing',
                status: { $in: ['pending', 'approved'] },
                viewingDate: new Date(viewingDate)
            });

            if (conflictingViewing) {
                throw new Error('Viewing slot is already booked for this date');
            }

            const booking = await Booking.create({
                apartment: apartmentId,
                buyer: userId,
                seller: apartment.owner,
                bookingType: 'viewing',
                viewingDate: new Date(viewingDate),
                viewingDuration: viewingDuration || 1,
                viewingNote,
                status: 'pending'
            });

            return await booking.populate([
                { path: 'apartment', select: 'title location rent image owner' },
                { path: 'buyer', select: 'name email' },
                { path: 'seller', select: 'name email' }
            ]);
        } catch (error) {
            throw error;
        }
    }

    // Create rental booking
    static async createRentalBooking(bookingData, userId) {
        try {
            const { apartmentId, unitNumber, moveInDate, leaseDuration, depositAmount, monthlyRent, rentalNote } = bookingData;

            // Check if apartment exists and is available
            const apartment = await Apartment.findById(apartmentId);
            if (!apartment) {
                throw new Error('Apartment not found');
            }

            if (apartment.status !== 'approved') {
                throw new Error('Apartment is not available for rental');
            }

            if (apartment.availableRentalUnits <= 0) {
                throw new Error('No rental units available for this apartment');
            }

            // Check if user is not booking their own apartment
            if (apartment.owner.toString() === userId) {
                throw new Error('Cannot rent your own apartment');
            }

            // Check if specific unit is available (if unitNumber provided)
            if (unitNumber) {
                const unit = apartment.unitDetails.find(u => u.unitNumber === unitNumber);
                if (!unit) {
                    throw new Error('Unit not found');
                }
                if (unit.status !== 'available') {
                    throw new Error('Unit is not available for rental');
                }
            }

            // Check for conflicting rental bookings
            const conflictingRental = await Booking.findOne({
                apartment: apartmentId,
                bookingType: 'rental',
                status: { $in: ['pending', 'approved'] },
                $or: [
                    { unitNumber: unitNumber },
                    { moveInDate: { $lte: new Date(moveInDate) } }
                ]
            });

            if (conflictingRental) {
                throw new Error('Unit is already booked for rental');
            }

            const booking = await Booking.create({
                apartment: apartmentId,
                buyer: userId,
                seller: apartment.owner,
                bookingType: 'rental',
                unitNumber,
                moveInDate: new Date(moveInDate),
                leaseDuration,
                depositAmount,
                monthlyRent,
                rentalNote,
                status: 'pending'
            });

            return await booking.populate([
                { path: 'apartment', select: 'title location rent image owner' },
                { path: 'buyer', select: 'name email' },
                { path: 'seller', select: 'name email' }
            ]);
        } catch (error) {
            throw error;
        }
    }

    // Legacy method for backward compatibility
    static async createBooking(bookingData, userId) {
        try {
            // If bookingType is specified, route to appropriate method
            if (bookingData.bookingType === 'viewing') {
                return await this.createViewingBooking(bookingData, userId);
            } else if (bookingData.bookingType === 'rental') {
                return await this.createRentalBooking(bookingData, userId);
            } else {
                // Default to viewing for backward compatibility
                const viewingData = {
                    apartmentId: bookingData.apartmentId,
                    viewingDate: bookingData.startDate || bookingData.startsAt,
                    viewingDuration: bookingData.duration || 1,
                    viewingNote: bookingData.message || bookingData.note
                };
                return await this.createViewingBooking(viewingData, userId);
            }
        } catch (error) {
            throw error;
        }
    }

    // Get user's viewing bookings
    static async getUserViewingBookings(userId) {
        try {
            return await Booking.find({
                buyer: userId,
                bookingType: 'viewing',
                status: { $ne: 'canceled' }
            })
                .populate('apartment', 'title location rent image')
                .populate('seller', 'name email')
                .sort({ viewingDate: -1 });
        } catch (error) {
            throw error;
        }
    }

    // Get user's rental bookings
    static async getUserRentalBookings(userId) {
        try {
            return await Booking.find({
                buyer: userId,
                bookingType: 'rental',
                status: { $ne: 'canceled' }
            })
                .populate('apartment', 'title location rent image')
                .populate('seller', 'name email')
                .sort({ moveInDate: -1 });
        } catch (error) {
            throw error;
        }
    }

    // Get all user bookings (both types)
    static async getUserBookings(userId) {
        try {
            return await Booking.find({ buyer: userId })
                .populate('apartment', 'title location rent image')
                .populate('seller', 'name email')
                .sort({ createdAt: -1 });
        } catch (error) {
            throw error;
        }
    }

    // Get owner's viewing requests
    static async getOwnerViewingRequests(ownerId) {
        try {
            return await Booking.find({
                seller: ownerId,
                bookingType: 'viewing',
                status: { $ne: 'canceled' }
            })
                .populate('apartment', 'title location rent image')
                .populate('buyer', 'name email')
                .sort({ viewingDate: -1 });
        } catch (error) {
            throw error;
        }
    }

    // Get owner's rental applications
    static async getOwnerRentalApplications(ownerId) {
        try {
            return await Booking.find({
                seller: ownerId,
                bookingType: 'rental',
                status: { $ne: 'canceled' }
            })
                .populate('apartment', 'title location rent image')
                .populate('buyer', 'name email')
                .sort({ moveInDate: -1 });
        } catch (error) {
            throw error;
        }
    }

    // Get all owner bookings (both types)
    static async getOwnerBookings(ownerId) {
        try {
            return await Booking.find({ seller: ownerId })
                .populate('apartment', 'title location rent image')
                .populate('buyer', 'name email')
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
                    { path: 'buyer', select: 'name email' },
                    { path: 'seller', select: 'name email' }
                ]);

            if (!booking) {
                throw new Error('Booking not found');
            }

            // Check if user can view this booking
            const canView =
                booking.buyer._id.toString() === userId ||
                booking.seller._id.toString() === userId ||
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
                booking.seller.toString() === userId ||
                userRole === 'admin';

            if (!canUpdate) {
                throw new Error('Not authorized to update this booking');
            }

            // Validate status transition (allow flexible changes requested by seller UX)
            const validTransitions = {
                pending: ['approved', 'declined', 'canceled'],
                approved: ['pending', 'declined', 'canceled'],
                declined: ['pending', 'approved', 'canceled'],
                canceled: [],
            };

            if (!validTransitions[booking.status]?.includes(status)) {
                throw new Error(`Invalid status transition from ${booking.status} to ${status}`);
            }

            // Transition-aware inventory adjustments
            const fromStatus = booking.status;
            const toStatus = status;

            // Helper booleans
            const wasApproved = fromStatus === 'approved';
            const becomesApproved = toStatus === 'approved';

            if (booking.bookingType === 'rental') {
                // If it was approved and is moving away from approved → free the unit
                if (wasApproved && !becomesApproved) {
                    await this.updateApartmentUnitStatus(
                        booking.apartment._id,
                        booking.unitNumber,
                        'available',
                        null
                    );
                }
                // If it was not approved and becomes approved → reserve/rent the unit
                if (!wasApproved && becomesApproved) {
                    await this.updateApartmentUnitStatus(
                        booking.apartment._id,
                        booking.unitNumber,
                        'rented',
                        booking.buyer
                    );
                }
            } else if (booking.bookingType === 'viewing') {
                // Viewing slots: leaving approved returns a slot; entering approved consumes a slot
                if (wasApproved && !becomesApproved) {
                    await this.updateViewingSlots(booking.apartment._id, 1);
                }
                if (!wasApproved && becomesApproved) {
                    await this.updateViewingSlots(booking.apartment._id, -1);
                }
            }

            const updatedBooking = await Booking.findByIdAndUpdate(
                bookingId,
                { status },
                { new: true, runValidators: true }
            ).populate([
                { path: 'apartment', select: 'title location rent image owner' },
                { path: 'buyer', select: 'name email' },
                { path: 'seller', select: 'name email' }
            ]);

            return updatedBooking;
        } catch (error) {
            throw error;
        }
    }

    // Helper method to update apartment unit status
    static async updateApartmentUnitStatus(apartmentId, unitNumber, status, rentedBy) {
        try {
            const apartment = await Apartment.findById(apartmentId);
            if (!apartment) {
                throw new Error('Apartment not found');
            }

            if (unitNumber) {
                const unit = apartment.unitDetails.find(u => u.unitNumber === unitNumber);
                if (unit) {
                    unit.status = status;
                    if (status === 'rented') {
                        unit.rentedBy = rentedBy;
                        unit.rentedAt = new Date();
                        apartment.availableRentalUnits = Math.max(0, apartment.availableRentalUnits - 1);
                    } else if (status === 'available') {
                        unit.rentedBy = undefined;
                        unit.rentedAt = undefined;
                        apartment.availableRentalUnits = Math.min(apartment.totalRentalUnits, apartment.availableRentalUnits + 1);
                    }
                }
            } else {
                // Update general availability
                if (status === 'rented') {
                    apartment.availableRentalUnits = Math.max(0, apartment.availableRentalUnits - 1);
                } else if (status === 'available') {
                    apartment.availableRentalUnits = Math.min(apartment.totalRentalUnits, apartment.availableRentalUnits + 1);
                }
            }

            await apartment.save();
        } catch (error) {
            throw error;
        }
    }

    // Helper method to update viewing slots
    static async updateViewingSlots(apartmentId, change) {
        try {
            const apartment = await Apartment.findById(apartmentId);
            if (!apartment) {
                throw new Error('Apartment not found');
            }

            apartment.viewingSlots = Math.max(0, apartment.viewingSlots + change);
            await apartment.save();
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
                booking.buyer.toString() === userId ||
                booking.seller.toString() === userId ||
                userRole === 'admin';

            if (!canCancel) {
                throw new Error('Not authorized to cancel this booking');
            }

            // Only allow cancellation of pending or approved bookings
            if (!['pending', 'approved'].includes(booking.status)) {
                throw new Error('Cannot cancel a booking with this status');
            }

            // If canceling a rental booking, free up the unit
            if (booking.bookingType === 'rental') {
                await this.updateApartmentUnitStatus(booking.apartment._id, booking.unitNumber, 'available', null);
            }

            const updatedBooking = await Booking.findByIdAndUpdate(
                bookingId,
                { status: 'canceled' },
                { new: true, runValidators: true }
            ).populate([
                { path: 'apartment', select: 'title location rent image owner' },
                { path: 'buyer', select: 'name email' },
                { path: 'seller', select: 'name email' }
            ]);

            return updatedBooking;
        } catch (error) {
            throw error;
        }
    }

    // Hard delete a booking (seller or admin only)
    static async hardDeleteBooking(bookingId, userId, userRole) {
        try {
            const booking = await Booking.findById(bookingId).populate('apartment', 'owner');
            if (!booking) throw new Error('Booking not found');

            // Only seller of the booking or admin can hard delete
            const isSeller = booking.seller.toString() === userId;
            if (!isSeller && userRole !== 'admin') {
                throw new Error('Not authorized to delete this booking');
            }

            await Booking.findByIdAndDelete(bookingId);
            return { message: 'Booking deleted successfully' };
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
                    { path: 'buyer', select: 'name email' },
                    { path: 'seller', select: 'name email' }
                ])
                .sort({ createdAt: -1 });
        } catch (error) {
            throw error;
        }
    }
}

module.exports = BookingService;
