const express = require('express');
const router = express.Router();
const publicController = require('../../controllers/public.controller');

router.get('/categories', publicController.getCategories);
router.get('/products', publicController.getProducts);
router.get('/products/:slug', publicController.getProductBySlug);
router.get('/stores', publicController.getStores);
router.get('/featured', publicController.getFeatured);

module.exports = router;
