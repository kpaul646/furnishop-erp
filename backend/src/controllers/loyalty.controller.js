const db = require('../config/database');

async function getPoints(req, res) {
  try {
    let points = await db('loyalty_points').where('user_id', req.user.sub).first();
    if (!points) {
      [points] = await db('loyalty_points').insert({ user_id: req.user.sub, points: 0 }).returning('*');
    }
    const history = await db('loyalty_transactions').where('user_id', req.user.sub).orderBy('created_at', 'desc').limit(20);
    res.json({ success: true, data: { points: points.points, history } });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed' } });
  }
}

async function earnPoints(userId, orderTotal, description, trx = null) {
  const query = trx || db;
  const points = Math.floor(orderTotal / 100);
  if (points <= 0) return;
  
  await query('loyalty_points').insert({ user_id: userId, points: 0 }).onConflict('user_id').ignore();
  await query('loyalty_points').where('user_id', userId).increment('points', points);
  await query('loyalty_transactions').insert({ user_id: userId, points, type: 'earn', description });
}

module.exports = { getPoints, earnPoints };
