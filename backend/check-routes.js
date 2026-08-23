const files = [
  './review.routes',
  './loyalty.routes',
  './wishlist.routes',
  './auth.routes',
  './store.routes',
  './product.routes',
  './order.routes',
  './pos.routes',
  './transfer.routes',
  './invoice.routes',
  './advert.routes',
  './staff.routes',
  './admin.routes',
  './organization.routes',
  './finance.routes',
  './hr.routes',
  './sales.routes',
  './extended.routes',
  './user.routes',
  './report.routes',
  './profit.routes',
  './dashboard.routes',
  './analytics.routes',
  './mpesa.routes',
  './mpesa-complete.routes',
  './payment.routes',
  './message.routes',
  './communication.routes',
  './customer-portal.routes',
  './email.routes',
  './payroll-workflow.routes',
  './webhook.routes',
  './location.routes',
  './public.routes',
];

const fs = require('fs');
const path = require('path');

files.forEach(file => {
  const fullPath = path.join(__dirname, 'src/routes/v1', file + '.js');
  const exists = fs.existsSync(fullPath);
  if (!exists) {
    console.log('MISSING:', file + '.js');
  }
});
