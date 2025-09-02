const Apartment = require('../models/Apartment');
const Review = require('../models/Review');
const Favorite = require('../models/Favorite');

class ApartmentService {
    static async createApartment(apartmentData, userId, userRole) {
        try {
            const { title, location, rent, beds, baths, size, image } = apartmentData;

            if (!title || !location || !rent || !beds || !baths || !size) {
                throw new Error('Missing required fields');
            }

            const apt = await Apartment.create({
                title, location, rent, beds, baths, size, image,
                owner: userId,
                status: userRole === 'admin' ? 'approved' : 'pending',
            });

            return await apt.populate('owner', 'name email role');
        } catch (error) {
            throw error;
        }
    }

    static async getAllApartments(userRole) {
        try {
            let query = {};

            // If user is not admin or not authenticated, only show approved apartments
            if (!userRole || userRole !== 'admin') {
                query.status = 'approved';
                query.visible = true;
            }

            const apartments = await Apartment.find(query).sort({ createdAt: -1 });

            // Add rating information to each apartment
            const apartmentsWithRatings = await Promise.all(
                apartments.map(async (apartment) => {
                    try {
                        // Get reviews count and average rating
                        const reviews = await Review.find({ apartment: apartment._id });
                        const reviewsCount = reviews.length;
                        const avgRating = reviewsCount > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviewsCount : 0;

                        return {
                            ...apartment.toObject(),
                            avgRating: Math.round(avgRating * 10) / 10, // Round to 1 decimal place
                            ratingsCount: reviewsCount,
                            reviewsCount: reviewsCount // Alias for compatibility
                        };
                    } catch (error) {
                        console.error(`Error calculating ratings for apartment ${apartment._id}:`, error);
                        return {
                            ...apartment.toObject(),
                            avgRating: 0,
                            ratingsCount: 0,
                            reviewsCount: 0
                        };
                    }
                })
            );

            return apartmentsWithRatings;
        } catch (error) {
            throw error;
        }
    }

    static async getFeaturedApartments(limit = 8) {
        try {
            const actualLimit = Math.max(1, Math.min(50, Number(limit)));
            const apartments = await Apartment.find({
                isFeatured: true,
                status: 'approved',
                visible: true
            })
                .sort({ updatedAt: -1 })
                .limit(actualLimit);

            // Add rating information to each apartment
            const apartmentsWithRatings = await Promise.all(
                apartments.map(async (apartment) => {
                    try {
                        // Get reviews count and average rating
                        const reviews = await Review.find({ apartment: apartment._id });
                        const reviewsCount = reviews.length;
                        const avgRating = reviewsCount > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviewsCount : 0;

                        return {
                            ...apartment.toObject(),
                            avgRating: Math.round(avgRating * 10) / 10, // Round to 1 decimal place
                            ratingsCount: reviewsCount,
                            reviewsCount: reviewsCount // Alias for compatibility
                        };
                    } catch (error) {
                        console.error(`Error calculating ratings for apartment ${apartment._id}:`, error);
                        return {
                            ...apartment.toObject(),
                            avgRating: 0,
                            ratingsCount: 0,
                            reviewsCount: 0
                        };
                    }
                })
            );

            return apartmentsWithRatings;
        } catch (error) {
            throw error;
        }
    }

    static async getTrendingApartments(limit = 8) {
        try {
            const actualLimit = Math.max(1, Math.min(50, Number(limit)));

            // Get all approved and visible apartments that have stock available
            const allApartments = await Apartment.find({
                availableRentalUnits: { $gt: 0 },
                status: 'approved',
                visible: true
            }).populate('owner', 'name email role');

            // Get favorites and reviews counts for each apartment
            const apartmentsWithStats = await Promise.all(
                allApartments.map(async (apartment) => {
                    try {
                        // Get favorites count
                        const favoritesCount = await Favorite.countDocuments({ apartment: apartment._id });

                        // Get reviews count and average rating
                        const reviews = await Review.find({ apartment: apartment._id });
                        const reviewsCount = reviews.length;
                        const avgRating = reviewsCount > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviewsCount : 0;

                        // Count 5-star reviews
                        const fiveStarReviews = reviews.filter(r => r.rating === 5).length;
                        const fiveStarUniqueUsers = new Set(
                            reviews.filter(r => r.rating === 5 && r.user).map(r => String(r.user))
                        ).size;

                        // Enforce: at least two 5-star ratings from different users
                        if (fiveStarUniqueUsers < 2) {
                            return null; // exclude from trending
                        }

                        return {
                            _id: apartment._id,
                            title: apartment.title,
                            location: apartment.location,
                            rent: apartment.rent,
                            beds: apartment.beds,
                            baths: apartment.baths,
                            size: apartment.size,
                            image: apartment.image,
                            owner: apartment.owner,
                            status: apartment.status,
                            visible: apartment.visible,
                            // Use the new stock fields expected by the frontend
                            availableRentalUnits: apartment.availableRentalUnits,
                            totalRentalUnits: apartment.totalRentalUnits,
                            isFeatured: apartment.isFeatured,
                            createdAt: apartment.createdAt,
                            updatedAt: apartment.updatedAt,
                            // Flatten rating stats for the card component
                            avgRating: Math.round(avgRating * 10) / 10,
                            ratingsCount: reviewsCount,
                            reviewsCount,
                            // Keep detailed stats if needed elsewhere
                            stats: {
                                favoritesCount,
                                reviewsCount,
                                avgRating: Math.round(avgRating * 10) / 10,
                                fiveStarReviews
                            }
                        };
                    } catch (error) {
                        console.error(`Error processing apartment ${apartment._id}:`, error);
                        return apartment;
                    }
                })
            );

            // Remove apartments that didn't meet the 5-star unique user requirement
            const filtered = apartmentsWithStats.filter(Boolean);

            // Sort by trending score (favorites + reviews + 5-star reviews)
            filtered.sort((a, b) => {
                const scoreA = (a.stats.favoritesCount * 2) + a.stats.reviewsCount + (a.stats.fiveStarReviews * 3);
                const scoreB = (b.stats.favoritesCount * 2) + b.stats.reviewsCount + (b.stats.fiveStarReviews * 3);
                return scoreB - scoreA;
            });

            return filtered.slice(0, actualLimit);
        } catch (error) {
            throw error;
        }
    }

    static async searchApartments(searchParams, userRole) {
        try {
            let query = {};

            // If user is not admin, only show approved apartments
            if (!userRole || userRole !== 'admin') {
                query.status = 'approved';
                query.visible = true;
            }

            // Add search filters
            if (searchParams.location) {
                query.location = { $regex: searchParams.location, $options: 'i' };
            }
            if (searchParams.minRent) {
                query.rent = { $gte: Number(searchParams.minRent) };
            }
            if (searchParams.maxRent) {
                if (query.rent) {
                    query.rent.$lte = Number(searchParams.maxRent);
                } else {
                    query.rent = { $lte: Number(searchParams.maxRent) };
                }
            }
            if (searchParams.beds) {
                query.beds = { $gte: Number(searchParams.beds) };
            }
            if (searchParams.baths) {
                query.baths = { $gte: Number(searchParams.baths) };
            }

            return await Apartment.find(query).sort({ createdAt: -1 });
        } catch (error) {
            throw error;
        }
    }

    static async getApartmentsByOwner(ownerId, userRole) {
        try {
            let query = { owner: ownerId };

            // If user is not admin, only show approved apartments
            if (!userRole || userRole !== 'admin') {
                query.status = 'approved';
                query.visible = true;
            }

            return await Apartment.find(query).sort({ createdAt: -1 });
        } catch (error) {
            throw error;
        }
    }

    static async getApartmentsByAvailability(availability, userRole) {
        try {
            let query = {};

            // If user is not admin, only show approved apartments
            if (!userRole || userRole !== 'admin') {
                query.status = 'approved';
                query.visible = true;
            }

            if (availability === 'available') {
                query.unitsAvailable = { $gt: 0 };
            } else if (availability === 'unavailable') {
                query.unitsAvailable = { $lte: 0 };
            }

            return await Apartment.find(query).sort({ createdAt: -1 });
        } catch (error) {
            throw error;
        }
    }

    static async getPendingApartments() {
        try {
            return await Apartment.find({ status: 'pending' })
                .populate('owner', 'name email role')
                .sort({ createdAt: -1 });
        } catch (error) {
            throw error;
        }
    }

    static async getApartmentById(apartmentId, userRole) {
        try {
            let query = { _id: apartmentId };

            // If user is not admin, only show approved apartments
            if (!userRole || userRole !== 'admin') {
                query.status = 'approved';
                query.visible = true;
            }

            const apartment = await Apartment.findOne(query).populate('owner', 'name email role');
            if (!apartment) {
                throw new Error('Apartment not found');
            }

            return apartment;
        } catch (error) {
            throw error;
        }
    }

    static async updateApartment(apartmentId, updateData, userId, userRole) {
        try {
            const apartment = await Apartment.findById(apartmentId);
            if (!apartment) {
                throw new Error('Apartment not found');
            }

            // Check ownership or admin role
            if (apartment.owner.toString() !== userId && userRole !== 'admin') {
                throw new Error('Not authorized to update this apartment');
            }

            const updatedApartment = await Apartment.findByIdAndUpdate(
                apartmentId,
                updateData,
                { new: true, runValidators: true }
            ).populate('owner', 'name email role');

            return updatedApartment;
        } catch (error) {
            throw error;
        }
    }

    static async updateStockAvailability(apartmentId, stockData, userId, userRole) {
        try {
            console.log('ApartmentService.updateStockAvailability called with:', { apartmentId, stockData, userId, userRole });

            const apartment = await Apartment.findById(apartmentId);
            if (!apartment) {
                throw new Error('Apartment not found');
            }

            console.log('Found apartment:', { id: apartment._id, owner: apartment.owner, currentStock: { availableRentalUnits: apartment.availableRentalUnits, viewingSlots: apartment.viewingSlots } });

            // Check ownership or admin role
            if (apartment.owner.toString() !== userId && userRole !== 'admin') {
                throw new Error('Not authorized to update this apartment');
            }

            // Map legacy unitsAvailable to new availableRentalUnits
            const updateData = { ...stockData };
            if (stockData.unitsAvailable !== undefined) {
                updateData.availableRentalUnits = stockData.unitsAvailable;
                // Also update totalRentalUnits if not set
                if (apartment.totalRentalUnits === undefined || apartment.totalRentalUnits === 1) {
                    updateData.totalRentalUnits = Math.max(stockData.unitsAvailable, 1);
                }
            }

            // Handle direct new field updates
            if (stockData.availableRentalUnits !== undefined) {
                updateData.availableRentalUnits = stockData.availableRentalUnits;
            }
            if (stockData.totalRentalUnits !== undefined) {
                updateData.totalRentalUnits = stockData.totalRentalUnits;
            }
            if (stockData.viewingSlots !== undefined) {
                updateData.viewingSlots = stockData.viewingSlots;
            }

            const updatedApartment = await Apartment.findByIdAndUpdate(
                apartmentId,
                updateData,
                { new: true, runValidators: true }
            ).populate('owner', 'name email role');

            return updatedApartment;
        } catch (error) {
            throw error;
        }
    }

    static async deleteApartment(apartmentId, userId, userRole) {
        try {
            const apartment = await Apartment.findById(apartmentId);
            if (!apartment) {
                throw new Error('Apartment not found');
            }

            // Check ownership or admin role
            if (apartment.owner.toString() !== userId && userRole !== 'admin') {
                throw new Error('Not authorized to delete this apartment');
            }

            await Apartment.findByIdAndDelete(apartmentId);
            return { message: 'Apartment deleted successfully' };
        } catch (error) {
            throw error;
        }
    }
}

module.exports = ApartmentService;
