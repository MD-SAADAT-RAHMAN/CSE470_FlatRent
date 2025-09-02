// backend/routes/apartments.js
const express = require('express');
const ApartmentController = require('../controllers/apartmentController');
const { authMiddleware, optionalAuthMiddleware, allowRoles } = require('../middleware/authMiddleware');

const router = express.Router();

/* ----------------- CREATE (seller/admin) ----------------- */
router.post('/', authMiddleware, allowRoles('seller', 'admin'), ApartmentController.createApartment);

/* ----------------- READ: list all ----------------- */
router.get('/', optionalAuthMiddleware, ApartmentController.getAllApartments);

/* ----------------- STATIC GET ROUTES (must be BEFORE /:id) ----------------- */
router.get('/featured', optionalAuthMiddleware, ApartmentController.getFeaturedApartments);

// GET /api/apartments/trending?limit=8&minScore=0 (optional)
router.get('/trending', optionalAuthMiddleware, ApartmentController.getTrendingApartments);

/* ----------------- SEARCH ----------------- */
router.get('/search', optionalAuthMiddleware, ApartmentController.searchApartments);

/* ----------------- OWNER APARTMENTS ----------------- */
router.get('/owner/:ownerId', optionalAuthMiddleware, ApartmentController.getApartmentsByOwner);

/* ----------------- GET BY AVAILABILITY ----------------- */
router.get('/availability', optionalAuthMiddleware, ApartmentController.getApartmentsByAvailability);

/* ----------------- GET PENDING APARTMENTS (admin only) ----------------- */
router.get('/pending', authMiddleware, allowRoles('admin'), ApartmentController.getPendingApartments);

/* ----------------- READ: single apartment ----------------- */
router.get('/:id', optionalAuthMiddleware, ApartmentController.getApartmentById);

/* ----------------- UPDATE (owner/admin) ----------------- */
router.put('/:id', authMiddleware, ApartmentController.updateApartment);

/* ----------------- UPDATE STOCK AVAILABILITY (owner/admin) ----------------- */
router.patch('/:id/stock', authMiddleware, ApartmentController.updateStockAvailability);

/* ----------------- INCREMENT VIEW COUNT ----------------- */
router.patch('/:id/view', ApartmentController.incrementView);

/* ----------------- DELETE (owner/admin) ----------------- */
router.delete('/:id', authMiddleware, ApartmentController.deleteApartment);

module.exports = router;
