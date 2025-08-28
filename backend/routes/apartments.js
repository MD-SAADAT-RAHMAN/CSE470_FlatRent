// backend/routes/apartments.js
const express = require('express');
const ApartmentController = require('../controllers/apartmentController');
const { authMiddleware, allowRoles } = require('../middleware/authMiddleware');

const router = express.Router();

/* ----------------- CREATE (seller/admin) ----------------- */
router.post('/', authMiddleware, allowRoles('seller', 'admin'), ApartmentController.createApartment);

/* ----------------- READ: list all ----------------- */
router.get('/', ApartmentController.getAllApartments);

/* ----------------- STATIC GET ROUTES (must be BEFORE /:id) ----------------- */
router.get('/featured', ApartmentController.getFeaturedApartments);

// GET /api/apartments/trending?limit=8&minScore=0 (optional)
router.get('/trending', ApartmentController.getTrendingApartments);

/* ----------------- SEARCH ----------------- */
router.get('/search', ApartmentController.searchApartments);

/* ----------------- OWNER APARTMENTS ----------------- */
router.get('/owner/:ownerId', ApartmentController.getApartmentsByOwner);

/* ----------------- READ: single apartment ----------------- */
router.get('/:id', ApartmentController.getApartmentById);

/* ----------------- UPDATE (owner/admin) ----------------- */
router.put('/:id', authMiddleware, ApartmentController.updateApartment);

/* ----------------- DELETE (owner/admin) ----------------- */
router.delete('/:id', authMiddleware, ApartmentController.deleteApartment);

module.exports = router;
