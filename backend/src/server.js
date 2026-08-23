require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');
const fileUpload = require('express-fileupload');
const logger = require('./utils/logger');
const { i18nMiddleware } = require('./i18n');
const { blockFileAccess, fileAccessLimiter } = require('./middleware/security.middleware');

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https:"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  },
}));
app.use(cors({
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Idempotency-Key'],
  exposedHeaders: ['X-Request-ID'],
}));

// Global rate limiter
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50000,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: { code: 'RATE_LIMIT_EXCEEDED', message: 'Too many requests' } },
}));

// Body parsing
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));
app.use(cookieParser());
app.use(fileUpload({ limits: { fileSize: 5 * 1024 * 1024 }, createParentPath: true }));
app.use('/uploads', express.static('uploads'));

// Serve frontend static files
app.use(express.static(path.join(__dirname, '../public')));
app.use(i18nMiddleware);
app.use(fileAccessLimiter);
app.use(blockFileAccess);
app.use(require('./middleware/tenant.middleware').tenantIsolation);

// Request logging
app.use(morgan('combined', { stream: { write: (message) => logger.info(message.trim()) } }));

// Request ID middleware
app.use((req, res, next) => {
  req.requestId = require('crypto').randomUUID();
  res.setHeader('X-Request-ID', req.requestId);
  next();
});

// Health check (no version prefix)
// Block any .env access
app.use((req, res, next) => {
  if (req.url.includes('.env')) {
    return res.status(404).send('Not found');
  }
  next();
});

app.get('/api/health', (req, res) => {
  res.json({ success: true, data: { status: 'ok', timestamp: new Date().toISOString(), uptime: process.uptime(), requestId: req.requestId } });
});

// API v1 routes
app.use('/api/v1', require('./routes/v1/index'));

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, error: { code: 'ROUTE_NOT_FOUND', message: 'Route not found', requestId: req.requestId } });
});

// Global error handler
app.use((err, req, res, next) => {
  logger.error('Unhandled error', { error: err.message, stack: err.stack, requestId: req.requestId });
  res.status(err.status || 500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
      requestId: req.requestId,
    },
  });
});

app.listen(PORT, '0.0.0.0', () => {
  logger.info('Server running on port ' + PORT + ' in ' + (process.env.NODE_ENV || 'development') + ' mode');
  logger.info('API v1: http://localhost:' + PORT + '/api/v1');
  logger.info('Health: http://localhost:' + PORT + '/api/health');
});

module.exports = app;













