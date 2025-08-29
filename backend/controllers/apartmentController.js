const Apartment = require('../models/Apartment');
const Review = require('../models/Review');

class ApartmentController {
    // Create new apartment
    static async createApartment(req, res) {
        try {
            const { title, location, rent, beds, baths, size, image } = req.body;

            if (!title || !location || !rent || !beds || !baths || !size) {
                return res.status(400).json({ message: 'Missing required fields' });
            }

            const apt = await Apartment.create({
                title, location, rent, beds, baths, size, image,
                owner: req.user.userId,
                status: req.user.role === 'admin' ? 'approved' : 'pending',
            });

            const populated = await apt.populate('owner', 'name email role');
            res.status(201).json(populated);
        } catch (error) {
            console.error('Error in createApartment:', error);
            res.status(500).json({ message: 'Error creating apartment', error: error.message });
        }
    }

    // Get all apartments - only show approved apartments to buyers, all to admins
    static async getAllApartments(req, res) {
        try {
            console.log('Fetching all apartments...');

            let query = {};

            // If user is not admin or not authenticated, only show approved apartments
            if (!req.user || req.user.role !== 'admin') {
                query.status = 'approved';
                query.visible = true;
            }

            const apartments = await Apartment.find(query).sort({ createdAt: -1 });
            console.log(`Found ${apartments.length} apartments`);
            res.json(apartments);
        } catch (error) {
            console.error('Error in getAllApartments:', error);
            res.status(500).json({ message: 'Error fetching apartments', error: error.message });
        }
    }

    // Get featured apartments - only approved and visible
    static async getFeaturedApartments(req, res) {
        try {
            const limit = Math.max(1, Math.min(50, Number(req.query.limit) || 8));
            const rows = await Apartment.find({
                isFeatured: true,
                status: 'approved',
                visible: true
            })
                .sort({ updatedAt: -1 })
                .limit(limit);
            res.json(rows);
        } catch (error) {
            console.error('Error in getFeaturedApartments:', error);
            res.status(500).json({ message: 'Error fetching featured', error: error.message });
        }
    }

    // Get trending apartments - only show approved, visible, in-stock trending apartments
    static async getTrendingApartments(req, res) {
        try {
            const limit = Math.max(1, Math.min(50, Number(req.query.limit) || 8));

            // Simple approach: get all approved and visible apartments and filter in JavaScript
            const allApartments = await Apartment.find({
                unitsAvailable: { $gt: 0 },
                status: 'approved',
                visible: true
            }).populate('owner', 'name email role');

            // Get favorites and reviews counts for each apartment
            const apartmentsWithStats = await Promise.all(
                allApartments.map(async (apartment) => {
                    try {
                        // Get favorites count
                        const Favorite = require('../models/Favorite');
                        const favoritesCount = await Favorite.countDocuments({ apartment: apartment._id });

                        // Get reviews count and average rating
                        const reviews = await Review.find({ apartment: apartment._id });
                        const reviewsCount = reviews.length;
                        const avgRating = reviewsCount > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviewsCount : 0;

                        // Count 5-star reviews
                        const fiveStarReviews = reviews.filter(r => r.rating === 5).length;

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
                            createdAt: apartment.createdAt,
                            updatedAt: apartment.updatedAt,
                            favoritesCount,
                            reviewsCount,
                            avgRating: Math.round(avgRating * 10) / 10, // Round to 1 decimal
                            fiveStarReviews,
                            engagementScore: (favoritesCount * 2) + (reviewsCount * 1.5) + (avgRating * 0.5) + (fiveStarReviews * 1)
                        };
                    } catch (error) {
                        console.error(`Error processing apartment ${apartment._id}:`, error);
                        return null;
                    }
                })
            );

            // Filter out null results and apartments that don't meet criteria
            const validApartments = apartmentsWithStats
                .filter(apt => apt !== null)
                .filter(apt => apt.favoritesCount >= 1 && apt.fiveStarReviews >= 2)
                .sort((a, b) => b.engagementScore - a.engagementScore)
                .slice(0, limit);

            console.log(`Trending apartments found: ${validApartments.length}`);
            res.json(validApartments);

        } catch (error) {
            console.error('Error in getTrendingApartments:', error);
            res.status(500).json({ message: 'Error fetching trending', error: error.message });
        }
    }

    // Get apartment by ID - check permissions and status
    static async getApartmentById(req, res) {
        try {
            console.log('Fetching apartment by ID:', req.params.id);

            // Validate the ID format
            if (!req.params.id || req.params.id.length !== 24) {
                return res.status(400).json({ message: 'Invalid apartment ID' });
            }

            const apartment = await Apartment.findById(req.params.id)
                .populate('owner', 'name email role');

            if (!apartment) {
                console.log('Apartment not found');
                return res.status(404).json({ message: 'Apartment not found' });
            }

            // Check if user can view this apartment
            let canView = false;

            if (req.user) {
                // User is authenticated
                canView =
                    req.user.role === 'admin' || // Admin can view all
                    apartment.owner._id.toString() === req.user.userId || // Owner can view their own
                    (apartment.status === 'approved' && apartment.visible); // Others can only view approved and visible
            } else {
                // User is not authenticated - only show approved and visible apartments
                canView = apartment.status === 'approved' && apartment.visible;
            }

            if (!canView) {
                console.log('Apartment not available - visible:', apartment.visible, 'status:', apartment.status);
                return res.status(403).json({ message: 'Apartment not available' });
            }

            // Fetch reviews separately since there's no direct reference
            let reviews = [];
            try {
                reviews = await Review.find({ apartment: req.params.id })
                    .populate('user', 'name')
                    .select('comment rating createdAt user')
                    .sort({ createdAt: -1 });
            } catch (reviewError) {
                console.error('Error fetching reviews:', reviewError);
                // Continue without reviews rather than failing the entire request
            }

            console.log(`Found apartment and ${reviews.length} reviews`);

            // Return apartment with reviews in the format frontend expects
            res.json({ apartment, reviews });
        } catch (error) {
            console.error('Error in getApartmentById:', error);
            res.status(500).json({ message: 'Error fetching apartment', error: error.message });
        }
    }

    // Update apartment
    static async updateApartment(req, res) {
        try {
            const apartment = await Apartment.findById(req.params.id);

            if (!apartment) {
                return res.status(404).json({ message: 'Apartment not found' });
            }

            // Check ownership or admin role
            if (apartment.owner.toString() !== req.user.userId && req.user.role !== 'admin') {
                return res.status(403).json({ message: 'Not authorized to update this apartment' });
            }

            const updatedApartment = await Apartment.findByIdAndUpdate(
                req.params.id,
                req.body,
                { new: true, runValidators: true }
            ).populate('owner', 'name email role');

            res.json(updatedApartment);
        } catch (error) {
            console.error('Error in updateApartment:', error);
            res.status(500).json({ message: 'Error updating apartment', error: error.message });
        }
    }

    // Delete apartment
    static async deleteApartment(req, res) {
        try {
            const apartment = await Apartment.findById(req.params.id);

            if (!apartment) {
                return res.status(404).json({ message: 'Apartment not found' });
            }

            // Check ownership or admin role
            if (apartment.owner.toString() !== req.user.userId && req.user.role !== 'admin') {
                return res.status(403).json({ message: 'Not authorized to delete this apartment' });
            }

            await Apartment.findByIdAndDelete(req.params.id);
            res.json({ message: 'Apartment deleted successfully' });
        } catch (error) {
            console.error('Error in deleteApartment:', error);
            res.status(500).json({ message: 'Error deleting apartment', error: error.message });
        }
    }

    // Get apartments by owner - remove strict filtering
    static async getApartmentsByOwner(req, res) {
        try {
            const apartments = await Apartment.find({ owner: req.params.ownerId })
                .populate('owner', 'name email role');
            res.json(apartments);
        } catch (error) {
            console.error('Error in getApartmentsByOwner:', error);
            res.status(500).json({ message: 'Error fetching owner apartments', error: error.message });
        }
    }

    // Search apartments - only search approved, visible, in-stock apartments
    static async searchApartments(req, res) {
        try {
            const { location, minRent, maxRent, beds, baths } = req.query;

            let query = {
                unitsAvailable: { $gt: 0 }, // Only search apartments in stock
                status: 'approved', // Only approved apartments
                visible: true // Only visible apartments
            };

            if (location) {
                query.location = { $regex: location, $options: 'i' };
            }
            if (minRent || maxRent) {
                query.rent = {};
                if (minRent) query.rent.$gte = Number(minRent);
                if (maxRent) query.rent.$lte = Number(maxRent);
            }
            if (beds) query.beds = { $gte: Number(beds) };
            if (baths) query.baths = { $gte: Number(baths) };

            const apartments = await Apartment.find(query).sort({ createdAt: -1 });
            res.json(apartments);
        } catch (error) {
            console.error('Error in searchApartments:', error);
            res.status(500).json({ message: 'Error searching apartments', error: error.message });
        }
    }

    // Update apartment stock availability
    static async updateStockAvailability(req, res) {
        try {
            const { unitsAvailable } = req.body;

            if (typeof unitsAvailable !== 'number' || unitsAvailable < 0) {
                return res.status(400).json({ message: 'unitsAvailable must be a non-negative number' });
            }

            const apartment = await Apartment.findById(req.params.id);
            if (!apartment) {
                return res.status(404).json({ message: 'Apartment not found' });
            }

            // Check ownership or admin role
            if (apartment.owner.toString() !== req.user.userId && req.user.role !== 'admin') {
                return res.status(403).json({ message: 'Not authorized to update this apartment' });
            }

            const updatedApartment = await Apartment.findByIdAndUpdate(
                req.params.id,
                { unitsAvailable },
                { new: true, runValidators: true }
            ).populate('owner', 'name email role');

            res.json(updatedApartment);
        } catch (error) {
            console.error('Error in updateStockAvailability:', error);
            res.status(500).json({ message: 'Error updating stock availability', error: error.message });
        }
    }

    // Get apartments by availability status
    static async getApartmentsByAvailability(req, res) {
        try {
            const { status } = req.query; // 'available', 'limited', 'out-of-stock'
            let query = {
                status: 'approved', // Only approved apartments
                visible: true // Only visible apartments
            };

            switch (status) {
                case 'available':
                    query.unitsAvailable = { $gt: 2 };
                    break;
                case 'limited':
                    query.unitsAvailable = { $gt: 0, $lte: 2 };
                    break;
                case 'out-of-stock':
                    query.unitsAvailable = { $lte: 0 };
                    break;
                default:
                    // Return all apartments with availability info
                    break;
            }

            const apartments = await Apartment.find(query)
                .populate('owner', 'name email role')
                .sort({ createdAt: -1 });

            // Add availability status to each apartment
            const apartmentsWithStatus = apartments.map(apt => {
                const aptObj = apt.toObject();
                aptObj.availabilityStatus = apt.availabilityStatus;
                aptObj.isOutOfStock = apt.isOutOfStock;
                return aptObj;
            });

            res.json(apartmentsWithStatus);
        } catch (error) {
            console.error('Error in getApartmentsByAvailability:', error);
            res.status(500).json({ message: 'Error fetching apartments by availability', error: error.message });
        }
    }

    // Get pending apartments for admin approval
    static async getPendingApartments(req, res) {
        try {
            // Only admins can access this endpoint
            if (req.user.role !== 'admin') {
                return res.status(403).json({ message: 'Access denied' });
            }

            const apartments = await Apartment.find({ status: 'pending' })
                .populate('owner', 'name email role')
                .sort({ createdAt: -1 });

            res.json(apartments);
        } catch (error) {
            console.error('Error in getPendingApartments:', error);
            res.status(500).json({ message: 'Error fetching pending apartments', error: error.message });
        }
    }
}

module.exports = ApartmentController;
