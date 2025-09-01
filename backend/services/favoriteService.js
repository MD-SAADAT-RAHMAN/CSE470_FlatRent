const Favorite = require('../models/Favorite');
const Apartment = require('../models/Apartment');

class FavoriteService {
    static async addToFavorites(apartmentId, userId) {
        try {
            // Check if apartment exists
            const apartment = await Apartment.findById(apartmentId);
            if (!apartment) {
                throw new Error('Apartment not found');
            }

            // Check if already favorited
            const existingFavorite = await Favorite.findOne({ user: userId, apartment: apartmentId });
            if (existingFavorite) {
                throw new Error('Apartment already in favorites');
            }

            const favorite = await Favorite.create({
                user: userId,
                apartment: apartmentId
            });

            return await favorite.populate('apartment', 'title location rent image');
        } catch (error) {
            throw error;
        }
    }

    static async getUserFavorites(userId) {
        try {
            return await Favorite.find({ user: userId })
                .populate('apartment', 'title location rent image status')
                .sort({ createdAt: -1 });
        } catch (error) {
            throw error;
        }
    }

    static async removeFromFavorites(favoriteId, userId) {
        try {
            const favorite = await Favorite.findById(favoriteId);
            if (!favorite) {
                throw new Error('Favorite not found');
            }

            // Check ownership
            if (favorite.user.toString() !== userId) {
                throw new Error('Not authorized to remove this favorite');
            }

            await favorite.deleteOne();
            return { message: 'Removed from favorites' };
        } catch (error) {
            throw error;
        }
    }

    static async checkFavoriteStatus(apartmentId, userId) {
        try {
            const favorite = await Favorite.findOne({ user: userId, apartment: apartmentId });
            return { isFavorited: !!favorite };
        } catch (error) {
            throw error;
        }
    }
}

module.exports = FavoriteService;
