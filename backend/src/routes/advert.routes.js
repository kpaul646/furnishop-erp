const express = require('express');
const router = express.Router();
const advertController = require('../controllers/advert.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// Public routes (no auth needed for website)
router.get('/active', advertController.getActiveAdverts);
router.get('/promotions/active', advertController.getActivePromotions);

// Protected routes (admin)
router.use(authenticate);
router.post('/', authorize('adverts.create'), advertController.createAdvert);
router.get('/', authorize('adverts.read'), advertController.listAdverts);
router.patch('/:id', authorize('adverts.create'), advertController.updateAdvert);
router.post('/promotions', authorize('adverts.create'), advertController.createPromotion);

module.exports = router;