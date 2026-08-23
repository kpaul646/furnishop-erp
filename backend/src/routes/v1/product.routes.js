const express = require('express');
const router = express.Router();
const productController = require('../../controllers/product.controller');
const { authenticate, authorize } = require('../../middleware/auth.middleware');
const { validate } = require('../../validators');
const { createProductSchema, updateProductSchema, addInventorySchema, productQuerySchema } = require('../../validators/product.validator');

router.use(authenticate);
router.use(require('../../middleware/org.middleware').orgFilter);

router.post('/categories', authorize('products.write'), productController.createCategory);
router.get('/categories', authorize('products.read'), productController.listCategories);

router.post('/', authorize('products.write'), validate(createProductSchema), productController.createProduct);
router.get('/', authorize('products.read'), validate(productQuerySchema, 'query'), productController.listProducts);
router.get('/:id', authorize('products.read'), productController.getProduct);
router.patch('/:id', authorize('products.write'), validate(updateProductSchema), productController.updateProduct);
router.delete('/:id', authorize('products.delete'), productController.deleteProduct);
router.post('/:id/inventory', authorize('inventory.adjust'), validate(addInventorySchema), productController.addInventory);

module.exports = router;

