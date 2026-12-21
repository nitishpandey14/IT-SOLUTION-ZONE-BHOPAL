const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const fs = require('fs');

const { apiLimiter } = require('./middleware/rateLimiters');
const { compressionMiddleware } = require('./middleware/compression');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const imageController = require('./controllers/imageController');
const apiRoutes = require('./routes/api');

function buildAllowedOrigins() {
  const configured = [
    process.env.FRONTEND_URL,
    process.env.ADMIN_URL,
    ...(process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(',') : []),
  ]
    .map((item) => (item || '').trim().replace(/\/+$/, ''))
    .filter(Boolean);

  if (process.env.NODE_ENV !== 'production') {
    configured.push('http://localhost:5173', 'http://localhost:5174', 'http://127.0.0.1:5173', 'http://127.0.0.1:5174');
  }

  return new Set(configured);
}

const app = express();
app.set('trust proxy', 1);
app.set('etag', 'weak');

app.use(compressionMiddleware());

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

const allowedOrigins = buildAllowedOrigins();

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const normalizedOrigin = origin.replace(/\/+$/, '');
      if (allowedOrigins.size === 0 || allowedOrigins.has(normalizedOrigin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS policy: Origin ${origin} is not allowed.`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Cache-Control', 'Pragma', 'If-None-Match'],
    exposedHeaders: ['ETag', 'Content-Length'],
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

const uploadsDir = path.join(__dirname, 'uploads');
const publicImagesDir = path.join(__dirname, 'public', 'images');
fs.mkdirSync(uploadsDir, { recursive: true });
fs.mkdirSync(publicImagesDir, { recursive: true });

app.use('/uploads', express.static(uploadsDir, { maxAge: '30d' }));
app.get('/uploads/:filename', imageController.serveUploadFallback);
app.use('/images', express.static(publicImagesDir, { maxAge: '7d' }));

app.get('/', (req, res) => {
  return res.status(200).json({
    status: 'success',
    message: 'IT SOLUTION ZONE BHOPAL Backend API',
    health: '/api/v1/health',
  });
});

app.use('/api/v1', apiLimiter, apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
