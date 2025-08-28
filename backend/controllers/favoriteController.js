const Favorite = require('../models/Favorite');
const Apartment = require('../models/Apartment');

class FavoriteController {
    // Add apartment to favorites
    static async addToFavorites(req, res) {
        try {
            const { apartmentId } = req.body;
            const userId = req.user.userId;

            // Check if apartment exists
            const apartment = await Apartment.findById(apartmentId);
            if (!apartment) {
                return res.status(404).json({ message: 'Apartment not found' });
            }

            // Check if already favorited
            const existingFavorite = await Favorite.findOne({ user: userId, apartment: apartmentId });
            if (existingFavorite) {
                return res.status(400).json({ message: 'Apartment already in favorites' });
            }

            const favorite = await Favorite.create({
                user: userId,
                apartment: apartmentId
            });

            const populated = await favorite.populate('apartment', 'title location rent image');
            res.status(201).json(populated);
        } catch (error) {
            res.status(500).json({ message: 'Error adding to favorites', error });
        }
    }

    // Get user's favorites
    static async getUserFavorites(req, res) {
        try {
            const userId = req.user.userId;
            const favorites = await Favorite.find({ user: userId })
                .populate('apartment', 'title location rent image status')
                .sort({ createdAt: -1 });

            res.json(favorites);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching favorites', error });
        }
    }

    // Remove from favorites
    static async removeFromFavorites(req, res) {
        try {
            const { favoriteId } = req.params;
            const userId = req.user.userId;

            const favorite = await Favorite.findById(favoriteId);
            if (!favorite) {
                return res.status(404).json({ message: 'Favorite not found' });
            }

            // Check ownership
            if (favorite.user.toString() !== userId) {
                return res.status(403).json({ message: 'Not authorized to remove this favorite' });
            }

            await favorite.deleteOne();
            res.json({ message: 'Removed from favorites' });
        } catch (error) {
            res.status(500).json({ message: 'Error removing from favorites', error });
        }
    }

    // Check if apartment is favorited by user
    static async checkFavoriteStatus(req, res) {
        try {
            const { apartmentId } = req.params;
            const userId = req.user.userId;

            const favorite = await Favorite.findOne({ user: userId, apartment: apartmentId });
            res.json({ isFavorited: !!favorite });
        } catch (error) {
            res.status(500).json({ message: 'Error checking favorite status', error });
        }
    }
}

module.exports = FavoriteController;
