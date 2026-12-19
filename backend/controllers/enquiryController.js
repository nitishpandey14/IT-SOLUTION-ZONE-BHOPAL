const mongoose = require('mongoose');
const Enquiry = require('../models/Enquiry');
const Product = require('../models/Product');

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

function escapeRegex(value = '') {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

exports.getAllEnquiries = async function (req, res, next) {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== 'all') {
      filter.status = req.query.status;
    }
    if (req.query.type && req.query.type !== 'all') {
      filter.enquiryType = req.query.type;
    }
    if (req.query.search) {
      const regex = { $regex: escapeRegex(String(req.query.search).trim()), $options: 'i' };
      filter.$or = [
        { name: regex },
        { email: regex },
        { phone: regex },
        { company: regex },
        { subject: regex },
        { message: regex },
      ];
    }

    const enquiries = await Enquiry.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({
      status: 'success',
      results: enquiries.length,
      data: enquiries,
    });
  } catch (error) {
    return next(error);
  }
};

exports.getEnquiry = async function (req, res, next) {
  try {
    const enquiry = await Enquiry.findById(req.params.id);

    if (!enquiry) {
      return res.status(404).json({
        status: 'error',
        message: 'Enquiry not found.',
      });
    }

    return res.status(200).json({
      status: 'success',
      data: enquiry,
    });
  } catch (error) {
    return next(error);
  }
};

exports.createEnquiry = async function (req, res, next) {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const phone = String(req.body.phone || '').trim();
    const message = String(req.body.message || '').trim();

    if (!name || !EMAIL_REGEX.test(email) || phone.length < 7 || !message) {
      return res.status(400).json({
        status: 'error',
        message: 'Valid name, email, phone number, and message are required.',
      });
    }

    let productId = null;
    let productName = String(req.body.productName || '').trim();
    if (req.body.productId && mongoose.Types.ObjectId.isValid(req.body.productId)) {
      const product = await Product.findById(req.body.productId);
      if (product) {
        productId = product._id;
        productName = productName || product.name;
      }
    }

    const enquiry = await Enquiry.create({
      name,
      email,
      phone,
      company: String(req.body.company || '').trim(),
      subject: String(req.body.subject || '').trim(),
      enquiryType: req.body.enquiryType || 'general',
      productId,
      productName,
      message,
    });

    return res.status(201).json({
      status: 'success',
      data: enquiry,
    });
  } catch (error) {
    return next(error);
  }
};

exports.updateEnquiryStatus = async function (req, res, next) {
  try {
    const updates = {};
    if (req.body.status !== undefined) {
      updates.status = req.body.status;
    }
    if (req.body.adminNotes !== undefined) {
      updates.adminNotes = String(req.body.adminNotes).trim();
    }

    const enquiry = await Enquiry.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!enquiry) {
      return res.status(404).json({
        status: 'error',
        message: 'Enquiry not found.',
      });
    }

    return res.status(200).json({
      status: 'success',
      data: enquiry,
    });
  } catch (error) {
    return next(error);
  }
};

exports.deleteEnquiry = async function (req, res, next) {
  try {
    const enquiry = await Enquiry.findByIdAndDelete(req.params.id);

    if (!enquiry) {
      return res.status(404).json({
        status: 'error',
        message: 'Enquiry not found.',
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Enquiry deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
};
