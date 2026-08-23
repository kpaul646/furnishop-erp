const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

router.use(authenticate);

router.post('/categories', authorize('products.write'), productController.createCategory);
router.get('/categories', authorize('products.read'), productController.listCategories);
router.post('/', authorize('products.write'), productController.createProduct);
router.get('/', authorize('products.read'), productController.listProducts);
router.get('/:id', authorize('products.read'), productController.getProduct);
router.post('/:id/inventory', authorize('inventory.adjust'), productController.addInventory);

module.exports = router;