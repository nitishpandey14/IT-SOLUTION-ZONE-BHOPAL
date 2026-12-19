const jwt = require('jsonwebtoken');
const { promisify } = require('util');
const Admin = require('../models/Admin');

exports.protect = async function (req, res, next) {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer ')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        status: 'error',
        message: 'Authentication required. Please log in.',
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        status: 'error',
        message: 'Server authentication secret is not configured.',
      });
    }

    const decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET);

    const currentAdmin = await Admin.findById(decoded.id);
    if (!currentAdmin || currentAdmin.isActive === false) {
      return res.status(401).json({
        status: 'error',
        message: 'The account for this token no longer exists or is disabled.',
      });
    }

    if ((decoded.v ?? 0) !== (currentAdmin.tokenVersion ?? 0)) {
      return res.status(401).json({
        status: 'error',
        message: 'Session was invalidated after a password update. Please log in again.',
      });
    }

    req.admin = currentAdmin;
    next();
  } catch (error) {
    return res.status(401).json({
      status: 'error',
      message: 'Session expired or invalid token. Please sign in again.',
    });
  }
};

exports.restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.admin || !roles.includes(req.admin.role)) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to perform this action.',
      });
    }
    next();
  };
};
