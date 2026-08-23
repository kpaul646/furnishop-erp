const express = require('express');
const router = express.Router();
const reviewController = require('../../controllers/review.controller');
const { authenticate } = require('../../middleware/auth.middleware');

router.get('/:productId', reviewController.getReviews);
router.post('/:productId', authenticate, reviewController.createReview);

module.exports = router;
