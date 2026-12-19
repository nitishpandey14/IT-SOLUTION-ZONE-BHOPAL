const multer = require('multer');

exports.notFoundHandler = (req, res) => {
  return res.status(404).json({
    status: 'error',
    message: `Route ${req.method} ${req.originalUrl} not found.`,
  });
};

exports.errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error.';

  if (err instanceof multer.MulterError) {
    statusCode = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'Uploaded file is too large. Maximum allowed size is 5MB.';
    }
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}.`;
  } else if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    message = `A record with this ${field} already exists.`;
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    const errors = Object.values(err.errors || {}).map((e) => e.message);
    message = errors.join(', ') || 'Validation failed.';
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Invalid or expired authentication token.';
  } else if (err.message && err.message.startsWith('Only JPG, PNG')) {
    statusCode = 400;
  } else if (err.message && err.message.startsWith('CORS policy')) {
    statusCode = 403;
  }

  if (statusCode === 500 && process.env.NODE_ENV === 'production') {
    console.error('Unhandled server error:', err);
    message = 'An unexpected server error occurred.';
  }

  return res.status(statusCode).json({
    status: 'error',
    message,
  });
};
