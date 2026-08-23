const db = require('../config/database');

class NotificationController {
  async getNotifications(req, res) {
    try {
      const notifications = await db('notifications')
        .where({ user_id: req.user.sub })
        .orderBy('created_at', 'desc')
        .limit(50);
      
      res.json({ success: true, data: { notifications } });
    } catch (error) {
      console.error('Get notifications error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async markAsRead(req, res) {
    try {
      const { notificationId } = req.params;
      await db('notifications')
        .where({ id: notificationId, user_id: req.user.sub })
        .update({ is_read: true });
      
      res.json({ success: true, message: 'Notification marked as read' });
    } catch (error) {
      console.error('Mark notification error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async markAllAsRead(req, res) {
    try {
      await db('notifications')
        .where({ user_id: req.user.sub, is_read: false })
        .update({ is_read: true });
      
      res.json({ success: true, message: 'All notifications marked as read' });
    } catch (error) {
      console.error('Mark all notifications error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async createNotification(userId, type, title, message) {
    try {
      await db('notifications').insert({
        user_id: userId,
        type,
        title,
        message,
        is_read: false,
      });
    } catch (error) {
      console.error('Create notification error:', error.message);
    }
  }
}

module.exports = new NotificationController();
