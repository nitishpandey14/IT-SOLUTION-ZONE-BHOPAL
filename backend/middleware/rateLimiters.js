const { rateLimit } = require('express-rate-limit');

const isTestEnv = process.env.NODE_ENV === 'test';

exports.apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isTestEnv ? 5000 : 300,
  skip: (req) => req.method === 'GET' && /\/images\/[^/]+\/file$/.test(req.path),
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'error',
    message: 'Too many requests from this IP. Please try again later.',
  },
});

exports.authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isTestEnv ? 5000 : 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'error',
    message: 'Too many authentication attempts. Please wait 15 minutes and try again.',
  },
});

exports.enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isTestEnv ? 5000 : 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'error',
    message: 'Too many enquiries submitted recently. Please try again shortly.',
  },
});
