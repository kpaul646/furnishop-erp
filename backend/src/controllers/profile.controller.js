const db = require('../config/database');
const bcrypt = require('bcrypt');

class ProfileController {
  async getProfile(req, res) {
    try {
      const userId = req.user.sub || req.user.id || req.user.userId;
      
      console.log('Getting profile for user ID:', userId);
      
      if (!userId) {
        return res.status(400).json({ success: false, error: 'User ID not found in token' });
      }
      
      const user = await db('users')
        .where({ id: userId })
        .select('id', 'email', 'created_at')
        .first();
      
      if (!user) {
        return res.status(404).json({ success: false, error: 'User not found' });
      }
      
      res.json({ success: true, data: { user } });
    } catch (error) {
      console.error('Get profile error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async updateProfile(req, res) {
    try {
      const userId = req.user.sub || req.user.id || req.user.userId;
      const { email } = req.body;
      const updateData = {};
      
      if (email) updateData.email = email;
      
      const [updatedUser] = await db('users')
        .where({ id: userId })
        .update(updateData)
        .returning(['id', 'email']);
      
      res.json({ success: true, data: { user: updatedUser } });
    } catch (error) {
      console.error('Update profile error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async updatePassword(req, res) {
    try {
      const userId = req.user.sub || req.user.id || req.user.userId;
      const { currentPassword, newPassword } = req.body;
      
      const user = await db('users').where({ id: userId }).first();
      if (!user) {
        return res.status(404).json({ success: false, error: 'User not found' });
      }
      
      const isValid = await bcrypt.compare(currentPassword, user.password);
      if (!isValid) {
        return res.status(400).json({ success: false, error: 'Current password is incorrect' });
      }
      
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      await db('users').where({ id: userId }).update({ password: hashedPassword });
      
      res.json({ success: true, message: 'Password updated successfully' });
    } catch (error) {
      console.error('Update password error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }
}

module.exports = new ProfileController();
