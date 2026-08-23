const db = require('./src/config/database');

async function seedNotifications() {
  try {
    const admin = await db('users').where({ email: 'admin@furnishop.co.ke' }).first();
    
    if (!admin) {
      console.log('Admin user not found');
      process.exit(1);
    }
    
    // Check if notifications table exists
    const exists = await db.schema.hasTable('notifications');
    if (!exists) {
      console.log('Notifications table does not exist');
      process.exit(0);
    }
    
    // Check existing notifications
    const existingCount = await db('notifications').count('id as count').first();
    console.log('Existing notifications:', existingCount.count);
    
    if (parseInt(existingCount.count) > 0) {
      console.log('Notifications already have data, skipping seed');
      process.exit(0);
    }
    
    // Sample notifications
    const sampleNotifications = [
      {
        user_id: admin.id,
        type: 'order',
        title: 'New Order Received',
        message: 'Order #ORD-2026-001 has been placed for KES 45,000',
        is_read: false,
      },
      {
        user_id: admin.id,
        type: 'stock',
        title: 'Low Stock Alert',
        message: 'Executive Office Desk is below reorder level (3 remaining)',
        is_read: false,
      },
      {
        user_id: admin.id,
        type: 'payment',
        title: 'Payment Received',
        message: 'M-Pesa payment of KES 25,000 received from customer',
        is_read: false,
      },
      {
        user_id: admin.id,
        type: 'user',
        title: 'New User Registered',
        message: 'A new customer has registered on the platform',
        is_read: true,
      },
    ];
    
    for (let i = 0; i < sampleNotifications.length; i++) {
      const notification = sampleNotifications[i];
      await db('notifications').insert({
        ...notification,
        created_at: new Date(Date.now() - (i * 1800000)), // Stagger by 30 minutes
      });
    }
    
    console.log('Seeded 4 sample notifications');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding notifications:', error.message);
    process.exit(1);
  }
}

seedNotifications();
