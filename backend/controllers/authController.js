const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const Admin = require('../models/Admin');
const { isMailerConfigured, sendPasswordResetEmail } = require('../utils/mailer');

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

function signToken(admin) {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET environment variable is required.');
  }

  const rawExpires = String(process.env.JWT_EXPIRES_IN || '7d').trim();
  const expiresIn = /^(\d+|\d+[smhdwy])$/i.test(rawExpires) ? rawExpires : '7d';

  return jwt.sign(
    { id: admin._id, v: admin.tokenVersion || 0 },
    process.env.JWT_SECRET,
    {
      expiresIn: '7d',
      expiresIn,
    }
  );
}

function sanitizeAdmin(admin) {
  if (!admin) return null;
  return {
    id: admin._id,
    _id: admin._id,
    name: admin.name,
    email: admin.email,
    phone: admin.phone || '',
    designation: admin.designation || 'Administrator',
    role: admin.role,
    lastLoginAt: admin.lastLoginAt,
    createdAt: admin.createdAt,
  };
}

function timingSafeMatch(input, expected) {
  if (!input || !expected) return false;
  const a = Buffer.from(String(input));
  const b = Buffer.from(String(expected));
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

exports.checkSetupStatus = async function (req, res, next) {
  try {
    const count = await Admin.countDocuments();
    return res.status(200).json({
      status: 'success',
      exists: count > 0,
      setupRequired: count === 0,
      requiresSetupToken: Boolean(process.env.ADMIN_SETUP_TOKEN),
    });
  } catch (error) {
    return next(error);
  }
};

exports.signup = async function (req, res, next) {
  try {
    const existingCount = await Admin.countDocuments();
    if (existingCount > 0) {
      return res.status(403).json({
        status: 'error',
        message: 'Initial admin setup is already completed and permanently disabled.',
      });
    }

    if (process.env.ADMIN_SETUP_TOKEN) {
      if (!timingSafeMatch(req.body.setupToken, process.env.ADMIN_SETUP_TOKEN)) {
        return res.status(403).json({
          status: 'error',
          message: 'Invalid or missing setup security token.',
        });
      }
    }

    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!name || name.length < 2) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide a valid administrator name (at least 2 characters).',
      });
    }
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide a valid email address.',
      });
    }
    if (password.length < 8) {
      return res.status(400).json({
        status: 'error',
        message: 'Password must be at least 8 characters long.',
      });
    }

    const admin = await Admin.create({
      name,
      email,
      password,
      role: 'admin',
      lastLoginAt: new Date(),
    });

    const token = signToken(admin);

    return res.status(201).json({
      status: 'success',
      message: 'Initial administrator account created successfully.',
      token,
      admin: sanitizeAdmin(admin),
    });
  } catch (error) {
    return next(error);
  }
};

exports.login = async function (req, res, next) {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!email || !password) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide email and password.',
      });
    }

    const admin = await Admin.findOne({ email }).select('+password');
    if (!admin || admin.isActive === false) {
      return res.status(401).json({
        status: 'error',
        message: 'Incorrect email or password.',
      });
    }

    const isMatch = await admin.correctPassword(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({
        status: 'error',
        message: 'Incorrect email or password.',
      });
    }

    admin.lastLoginAt = new Date();
    await admin.save({ validateBeforeSave: false });

    const token = signToken(admin);

    return res.status(200).json({
      status: 'success',
      token,
      admin: sanitizeAdmin(admin),
    });
  } catch (error) {
    return next(error);
  }
};

exports.getMe = async function (req, res) {
  return res.status(200).json({
    status: 'success',
    admin: sanitizeAdmin(req.admin),
  });
};

exports.updateProfile = async function (req, res, next) {
  try {
    const updates = {};
    if (req.body.name !== undefined) {
      const name = String(req.body.name).trim();
      if (name.length < 2) {
        return res.status(400).json({ status: 'error', message: 'Name must be at least 2 characters.' });
      }
      updates.name = name;
    }
    if (req.body.email !== undefined) {
      const email = String(req.body.email).trim().toLowerCase();
      if (!EMAIL_REGEX.test(email)) {
        return res.status(400).json({ status: 'error', message: 'Please provide a valid email address.' });
      }
      const existing = await Admin.findOne({ email, _id: { $ne: req.admin._id } });
      if (existing) {
        return res.status(409).json({ status: 'error', message: 'Another admin already uses this email.' });
      }
      updates.email = email;
    }
    if (req.body.phone !== undefined) {
      updates.phone = String(req.body.phone).trim();
    }
    if (req.body.designation !== undefined) {
      updates.designation = String(req.body.designation).trim();
    }

    const updatedAdmin = await Admin.findByIdAndUpdate(req.admin._id, updates, {
      new: true,
      runValidators: true,
    });

    return res.status(200).json({
      status: 'success',
      message: 'Profile updated successfully.',
      admin: sanitizeAdmin(updatedAdmin),
    });
  } catch (error) {
    return next(error);
  }
};

exports.updatePassword = async function (req, res, next) {
  try {
    const currentPassword = String(req.body.currentPassword || '');
    const newPassword = String(req.body.newPassword || '');

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        status: 'error',
        message: 'Current password and new password are required.',
      });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({
        status: 'error',
        message: 'New password must be at least 8 characters long.',
      });
    }

    const admin = await Admin.findById(req.admin._id).select('+password');
    if (!admin) {
      return res.status(404).json({ status: 'error', message: 'Administrator not found.' });
    }

    const isMatch = await admin.correctPassword(currentPassword, admin.password);
    if (!isMatch) {
      return res.status(401).json({
        status: 'error',
        message: 'Current password is incorrect.',
      });
    }

    admin.password = newPassword;
    await admin.save();

    const token = signToken(admin);

    return res.status(200).json({
      status: 'success',
      token,
      message: 'Password updated successfully.',
    });
  } catch (error) {
    return next(error);
  }
};

exports.forgotPassword = async function (req, res, next) {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide a valid email address.',
      });
    }

    const genericMessage =
      'If an administrator account exists for that email, password reset instructions have been issued.';

    const admin = await Admin.findOne({ email });
    if (!admin || admin.isActive === false) {
      return res.status(200).json({
        status: 'success',
        message: genericMessage,
        emailSent: false,
      });
    }

    const resetToken = admin.createPasswordResetToken();
    await admin.save({ validateBeforeSave: false });

    const adminOrigin = (process.env.ADMIN_URL || 'http://localhost:5174').replace(/\/+$/, '');
    const resetUrl = `${adminOrigin}/reset-password/${resetToken}`;

    if (isMailerConfigured()) {
      try {
        await sendPasswordResetEmail({
          to: admin.email,
          name: admin.name,
          resetUrl,
        });
        return res.status(200).json({
          status: 'success',
          message: genericMessage,
          emailSent: true,
        });
      } catch (mailError) {
        admin.passwordResetToken = undefined;
        admin.passwordResetExpires = undefined;
        await admin.save({ validateBeforeSave: false });
        return res.status(500).json({
          status: 'error',
          message: 'Unable to send reset email right now. Please try again later.',
        });
      }
    }

    if (process.env.NODE_ENV !== 'production') {
      console.info(`[DEV PASSWORD RESET] Admin: ${admin.email} | Reset URL: ${resetUrl}`);
    }

    return res.status(200).json({
      status: 'success',
      message: `${genericMessage} (Email transport is not configured; check server logs or use the recovery script if local.)`,
      emailSent: false,
    });
  } catch (error) {
    return next(error);
  }
};

exports.resetPassword = async function (req, res, next) {
  try {
    const rawToken = String(req.params.token || '').trim();
    const newPassword = String(req.body.password || '');

    if (!rawToken) {
      return res.status(400).json({
        status: 'error',
        message: 'Reset token is required.',
      });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({
        status: 'error',
        message: 'Password must be at least 8 characters long.',
      });
    }

    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');
    const admin = await Admin.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() },
    }).select('+passwordResetToken +passwordResetExpires');

    if (!admin) {
      return res.status(400).json({
        status: 'error',
        message: 'Password reset token is invalid or has expired.',
      });
    }

    admin.password = newPassword;
    admin.passwordResetToken = undefined;
    admin.passwordResetExpires = undefined;
    await admin.save();

    return res.status(200).json({
      status: 'success',
      message: 'Password reset successfully. You can now sign in with your new password.',
    });
  } catch (error) {
    return next(error);
  }
};

exports.logout = async function (req, res) {
  return res.status(200).json({
    status: 'success',
    message: 'Logged out successfully.',
  });
};
