const db = require('../config/database');

async function getReviews(req, res) {
  try {
    const reviews = await db('reviews')
      .join('users', 'reviews.user_id', 'users.id')
      .where('reviews.product_id', req.params.productId)
      .select('reviews.*', 'users.email as user_email')
      .orderBy('reviews.created_at', 'desc');
    
    const avg = await db('reviews').where('product_id', req.params.productId).avg('rating as avg').first();
    
    res.json({ success: true, data: { reviews, averageRating: parseFloat(avg.avg || 0).toFixed(1), total: reviews.length } });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed' } });
  }
}

async function createReview(req, res) {
  try {
    const { rating, comment } = req.body;
    await db('reviews').insert({
      user_id: req.user.sub,
      product_id: req.params.productId,
      rating,
      comment,
    }).onConflict(['user_id', 'product_id']).merge({ rating, comment, created_at: new Date() });
    res.status(201).json({ success: true, message: 'Review submitted' });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed' } });
  }
}

module.exports = { getReviews, createReview };
