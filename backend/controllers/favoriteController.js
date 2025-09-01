const FavoriteService = require('../services/favoriteService');

class FavoriteController {
    // Add apartment to favorites
    static async addToFavorites(req, res) {
        try {
            const { apartmentId } = req.body;
            const userId = req.user.userId;

            const result = await FavoriteService.addToFavorites(apartmentId, userId);
            res.status(201).json(result);
        } catch (error) {
            res.status(500).json({ message: 'Error adding to favorites', error });
        }
    }

    // Get user's favorites
    static async getUserFavorites(req, res) {
        try {
            const userId = req.user.userId;
            const favorites = await FavoriteService.getUserFavorites(userId);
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

            const result = await FavoriteService.removeFromFavorites(favoriteId, userId);
            res.json(result);
        } catch (error) {
            res.status(500).json({ message: 'Error removing from favorites', error });
        }
    }

    // Check if apartment is favorited by user
    static async checkFavoriteStatus(req, res) {
        try {
            const { apartmentId } = req.params;
            const userId = req.user.userId;

            const result = await FavoriteService.checkFavoriteStatus(apartmentId, userId);
            res.json(result);
        } catch (error) {
            res.status(500).json({ message: 'Error checking favorite status', error });
        }
    }
}

module.exports = FavoriteController;
