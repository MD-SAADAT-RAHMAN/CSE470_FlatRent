// Migration script to convert existing bookings to new structure
const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Apartment = require('../models/Apartment');

async function migrateBookings() {
    try {
        console.log('Starting booking migration...');

        // Get all existing bookings
        const existingBookings = await Booking.find({});
        console.log(`Found ${existingBookings.length} existing bookings to migrate`);

        let migratedCount = 0;
        let errorCount = 0;

        for (const booking of existingBookings) {
            try {
                // Skip if already migrated (has bookingType)
                if (booking.bookingType) {
                    console.log(`Booking ${booking._id} already migrated, skipping...`);
                    continue;
                }

                // Set bookingType to 'viewing' for all existing bookings
                booking.bookingType = 'viewing';

                // Map legacy fields to new fields
                if (booking.startsAt && !booking.viewingDate) {
                    booking.viewingDate = booking.startsAt;
                }
                if (booking.duration && !booking.viewingDuration) {
                    booking.viewingDuration = booking.duration;
                }
                if (booking.note && !booking.viewingNote) {
                    booking.viewingNote = booking.note;
                }
                if (booking.message && !booking.viewingNote) {
                    booking.viewingNote = booking.message;
                }

                // Ensure buyer and seller fields are set
                if (!booking.buyer && booking.user) {
                    booking.buyer = booking.user;
                }
                if (!booking.seller) {
                    const apartment = await Apartment.findById(booking.apartment);
                    if (apartment) {
                        booking.seller = apartment.owner;
                    }
                }

                await booking.save();
                migratedCount++;
                console.log(`Migrated booking ${booking._id}`);

            } catch (error) {
                console.error(`Error migrating booking ${booking._id}:`, error.message);
                errorCount++;
            }
        }

        console.log(`Migration completed: ${migratedCount} bookings migrated, ${errorCount} errors`);

        // Update apartments to have default viewing and rental settings
        console.log('Updating apartments with default viewing and rental settings...');

        const apartments = await Apartment.find({});
        let apartmentUpdateCount = 0;

        for (const apartment of apartments) {
            try {
                // Set default viewing slots if not set
                if (apartment.viewingSlots === undefined) {
                    apartment.viewingSlots = 5;
                }

                // Set default rental units if not set
                if (apartment.totalRentalUnits === undefined) {
                    apartment.totalRentalUnits = 1;
                }
                if (apartment.availableRentalUnits === undefined) {
                    apartment.availableRentalUnits = 1;
                }

                // Create default unit details if not set
                if (!apartment.unitDetails || apartment.unitDetails.length === 0) {
                    apartment.unitDetails = [{
                        unitNumber: 'A-101',
                        status: 'available'
                    }];
                }

                // Set viewing hours if not set
                if (!apartment.viewingHours) {
                    apartment.viewingHours = '9:00-17:00';
                }

                await apartment.save();
                apartmentUpdateCount++;
                console.log(`Updated apartment ${apartment._id}`);

            } catch (error) {
                console.error(`Error updating apartment ${apartment._id}:`, error.message);
            }
        }

        console.log(`Apartment updates completed: ${apartmentUpdateCount} apartments updated`);

    } catch (error) {
        console.error('Migration failed:', error);
        throw error;
    }
}

// Rollback function
async function rollbackMigration() {
    try {
        console.log('Starting rollback...');

        // Remove bookingType from all bookings
        const result = await Booking.updateMany(
            { bookingType: { $exists: true } },
            {
                $unset: {
                    bookingType: 1,
                    viewingDate: 1,
                    viewingDuration: 1,
                    viewingNote: 1,
                    unitNumber: 1,
                    moveInDate: 1,
                    leaseDuration: 1,
                    depositAmount: 1,
                    monthlyRent: 1,
                    rentalNote: 1
                }
            }
        );

        console.log(`Rollback completed: ${result.modifiedCount} bookings rolled back`);

    } catch (error) {
        console.error('Rollback failed:', error);
        throw error;
    }
}

// Main execution
async function main() {
    const args = process.argv.slice(2);
    const command = args[0];

    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/flatfinder', {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });

        console.log('Connected to MongoDB');

        if (command === 'rollback') {
            await rollbackMigration();
        } else {
            await migrateBookings();
        }

        console.log('Migration process completed successfully');
        process.exit(0);

    } catch (error) {
        console.error('Migration process failed:', error);
        process.exit(1);
    }
}

// Run if called directly
if (require.main === module) {
    main();
}

module.exports = { migrateBookings, rollbackMigration };
