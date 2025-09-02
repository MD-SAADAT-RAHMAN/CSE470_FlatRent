const ApartmentService = require('../services/apartmentService');

class ApartmentController {
    // Create new apartment
    static async createApartment(req, res) {
        try {
            const result = await ApartmentService.createApartment(req.body, req.user.userId, req.user.role);
            res.status(201).json(result);
        } catch (error) {
            console.error('Error in createApartment:', error);
            res.status(500).json({ message: 'Error creating apartment', error: error.message });
        }
    }

    // Get all apartments - only show approved apartments to buyers, all to admins
    static async getAllApartments(req, res) {
        try {
            console.log('Fetching all apartments...');
            const userRole = req.user ? req.user.role : null;
            const apartments = await ApartmentService.getAllApartments(userRole);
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
            const limit = req.query.limit || 8;
            const apartments = await ApartmentService.getFeaturedApartments(limit);
            res.json(apartments);
        } catch (error) {
            console.error('Error in getFeaturedApartments:', error);
            res.status(500).json({ message: 'Error fetching featured', error: error.message });
        }
    }

    // Get trending apartments - only show approved, visible, in-stock trending apartments
    static async getTrendingApartments(req, res) {
        try {
            const limit = req.query.limit || 8;
            const apartments = await ApartmentService.getTrendingApartments(limit);
            res.json(apartments);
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

            const userRole = req.user ? req.user.role : null;
            const apartment = await ApartmentService.getApartmentById(req.params.id, userRole);

            // Fetch reviews separately since there's no direct reference
            let reviews = [];
            try {
                const Review = require('../models/Review');
                reviews = await Review.find({ apartment: req.params.id })
                    .populate('user', 'name email')
                    .select('comment rating createdAt user')
                    .sort({ createdAt: -1 });
            } catch (error) {
                console.error('Error fetching reviews:', error);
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
            const updatedApartment = await ApartmentService.updateApartment(
                req.params.id,
                req.body,
                req.user.userId,
                req.user.role
            );
            res.json(updatedApartment);
        } catch (error) {
            console.error('Error in updateApartment:', error);
            res.status(500).json({ message: 'Error updating apartment', error: error.message });
        }
    }

    // Delete apartment
    static async deleteApartment(req, res) {
        try {
            const result = await ApartmentService.deleteApartment(
                req.params.id,
                req.user.userId,
                req.user.role
            );
            res.json(result);
        } catch (error) {
            console.error('Error in deleteApartment:', error);
            res.status(500).json({ message: 'Error deleting apartment', error: error.message });
        }
    }

    // Get apartments by owner - remove strict filtering
    static async getApartmentsByOwner(req, res) {
        try {
            const userRole = req.user ? req.user.role : null;
            const apartments = await ApartmentService.getApartmentsByOwner(req.params.ownerId, userRole);
            res.json(apartments);
        } catch (error) {
            console.error('Error in getApartmentsByOwner:', error);
            res.status(500).json({ message: 'Error fetching owner apartments', error: error.message });
        }
    }

    // Search apartments - only search approved, visible, in-stock apartments
    static async searchApartments(req, res) {
        try {
            const userRole = req.user ? req.user.role : null;
            const apartments = await ApartmentService.searchApartments(req.query, userRole);
            res.json(apartments);
        } catch (error) {
            console.error('Error in searchApartments:', error);
            res.status(500).json({ message: 'Error searching apartments', error: error.message });
        }
    }

    // Update apartment stock availability
    static async updateStockAvailability(req, res) {
        try {
            console.log('Stock update request received');
            console.log('Request params:', req.params);
            console.log('Request body:', req.body);
            console.log('Request user:', req.user);

            const { unitsAvailable, availableRentalUnits, totalRentalUnits, viewingSlots } = req.body;

            // Support both legacy and new field names
            const stockData = {};

            if (unitsAvailable !== undefined) {
                if (typeof unitsAvailable !== 'number' || unitsAvailable < 0) {
                    return res.status(400).json({ message: 'unitsAvailable must be a non-negative number' });
                }
                stockData.unitsAvailable = unitsAvailable;
            }

            if (availableRentalUnits !== undefined) {
                const numValue = parseInt(availableRentalUnits);
                if (isNaN(numValue) || numValue < 0) {
                    return res.status(400).json({ message: 'availableRentalUnits must be a non-negative number' });
                }
                stockData.availableRentalUnits = numValue;
            }

            if (totalRentalUnits !== undefined) {
                if (typeof totalRentalUnits !== 'number' || totalRentalUnits < 0) {
                    return res.status(400).json({ message: 'totalRentalUnits must be a non-negative number' });
                }
                stockData.totalRentalUnits = totalRentalUnits;
            }

            if (viewingSlots !== undefined) {
                const numValue = parseInt(viewingSlots);
                if (isNaN(numValue) || numValue < 0) {
                    return res.status(400).json({ message: 'viewingSlots must be a non-negative number' });
                }
                stockData.viewingSlots = numValue;
            }

            console.log('Final stockData to send to service:', stockData);

            const updatedApartment = await ApartmentService.updateStockAvailability(
                req.params.id,
                stockData,
                req.user.userId,
                req.user.role
            );
            res.json(updatedApartment);
        } catch (error) {
            console.error('Error in updateStockAvailability:', error);
            res.status(500).json({ message: 'Error updating stock availability', error: error.message });
        }
    }

    // Get apartments by availability status
    static async getApartmentsByAvailability(req, res) {
        try {
            const userRole = req.user ? req.user.role : null;
            const apartments = await ApartmentService.getApartmentsByAvailability(req.query.status, userRole);
            res.json(apartments);
        } catch (error) {
            console.error('Error in getApartmentsByAvailability:', error);
            res.status(500).json({ message: 'Error fetching apartments by availability', error: error.message });
        }
    }

    // Get pending apartments for admin approval
    static async getPendingApartments(req, res) {
        try {
            const apartments = await ApartmentService.getPendingApartments();
            res.json(apartments);
        } catch (error) {
            console.error('Error in getPendingApartments:', error);
            res.status(500).json({ message: 'Error fetching pending apartments', error: error.message });
        }
    }

    // Increment apartment view count
    static async incrementView(req, res) {
        try {
            const apartment = await Apartment.findById(req.params.id);
            if (!apartment) {
                return res.status(404).json({ message: 'Apartment not found' });
            }

            apartment.views = (apartment.views || 0) + 1;
            await apartment.save();

            res.json({ message: 'View count incremented' });
        } catch (error) {
            console.error('Error in incrementView:', error);
            res.status(500).json({ message: 'Error incrementing view count' });
        }
    }
}

module.exports = ApartmentController;
