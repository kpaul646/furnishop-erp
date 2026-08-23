const db = require('../config/database');

async function getWishlist(req, res) {
  try {
    const items = await db('wishlists')
      .join('products', 'wishlists.product_id', 'products.id')
      .where('wishlists.user_id', req.user.sub)
      .select('products.*', 'wishlists.created_at as added_at');
    res.json({ success: true, data: { items } });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed' } });
  }
}

async function addToWishlist(req, res) {
  try {
    await db('wishlists').insert({
      user_id: req.user.sub,
      product_id: req.body.productId,
    }).onConflict(['user_id', 'product_id']).ignore();
    res.json({ success: true, message: 'Added to wishlist' });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed' } });
  }
}

async function removeFromWishlist(req, res) {
  try {
    await db('wishlists').where({ user_id: req.user.sub, product_id: req.params.productId }).delete();
    res.json({ success: true, message: 'Removed from wishlist' });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed' } });
  }
}

module.exports = { getWishlist, addToWishlist, removeFromWishlist };
