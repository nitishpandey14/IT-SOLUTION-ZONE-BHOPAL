const mongoose = require('mongoose');
const Product = require('../models/Product');

function escapeRegex(value = '') {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

exports.getAllProducts = async function (req, res, next) {
  try {
    const filter = {};

    if (req.query.activeOnly === 'true') {
      filter.isActive = { $ne: false };
    }

    if (req.query.featured === 'true') {
      filter.featured = true;
    }

    if (req.query.category && req.query.category !== 'All') {
      const catTerm = String(req.query.category).trim();
      filter.category = { $regex: escapeRegex(catTerm), $options: 'i' };
    }

    if (req.query.brand && req.query.brand !== 'All') {
      filter.brand = { $regex: `^${escapeRegex(String(req.query.brand).trim())}$`, $options: 'i' };
    }

    if (req.query.search) {
      const searchRegex = { $regex: escapeRegex(String(req.query.search).trim()), $options: 'i' };
      filter.$or = [
        { name: searchRegex },
        { brand: searchRegex },
        { category: searchRegex },
        { sku: searchRegex },
        { shortDescription: searchRegex },
        { description: searchRegex },
      ];
    }

    let sortSpec = { createdAt: -1 };
    if (req.query.sort === 'price_asc') sortSpec = { price: 1 };
    else if (req.query.sort === 'price_desc') sortSpec = { price: -1 };
    else if (req.query.sort === 'name') sortSpec = { name: 1 };

    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 100, 1), 500);
    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      Product.find(filter).sort(sortSpec).skip(skip).limit(limit),
      Product.countDocuments(filter),
    ]);

    return res.status(200).json({
      status: 'success',
      results: products.length,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
      data: products,
    });
  } catch (error) {
    return next(error);
  }
};

exports.getProduct = async function (req, res, next) {
  try {
    const param = req.params.id;
    let product = null;

    if (mongoose.Types.ObjectId.isValid(param)) {
      product = await Product.findById(param);
    }
    if (!product) {
      product = await Product.findOne({ slug: param.toLowerCase() });
    }

    if (!product) {
      return res.status(404).json({
        status: 'error',
        message: 'Product not found.',
      });
    }

    return res.status(200).json({
      status: 'success',
      data: product,
    });
  } catch (error) {
    return next(error);
  }
};

exports.createProduct = async function (req, res, next) {
  try {
    const payload = {
      name: req.body.name,
      price: Number(req.body.price),
      category: req.body.category,
      brand: req.body.brand,
      sku: req.body.sku,
      shortDescription: req.body.shortDescription,
      description: req.body.description,
      features: Array.isArray(req.body.features) ? req.body.features : [],
      specifications: Array.isArray(req.body.specifications) ? req.body.specifications : [],
      image: req.body.image,
      images: Array.isArray(req.body.images) ? req.body.images : [],
      stock: req.body.stock !== undefined ? Number(req.body.stock) : 0,
      inStock: req.body.inStock !== undefined ? Boolean(req.body.inStock) : true,
      featured: Boolean(req.body.featured),
      isActive: req.body.isActive !== undefined ? Boolean(req.body.isActive) : true,
      gstIncluded: Boolean(req.body.gstIncluded),
    };

    if (!payload.name || !payload.category || Number.isNaN(payload.price) || payload.price < 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Product name, category, and a valid non-negative price are required.',
      });
    }

    const product = await Product.create(payload);

    return res.status(201).json({
      status: 'success',
      data: product,
    });
  } catch (error) {
    return next(error);
  }
};

exports.updateProduct = async function (req, res, next) {
  try {
    const allowedFields = [
      'name',
      'price',
      'category',
      'brand',
      'sku',
      'shortDescription',
      'description',
      'features',
      'specifications',
      'image',
      'images',
      'stock',
      'inStock',
      'featured',
      'isActive',
      'gstIncluded',
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const product = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({
        status: 'error',
        message: 'Product not found.',
      });
    }

    return res.status(200).json({
      status: 'success',
      data: product,
    });
  } catch (error) {
    return next(error);
  }
};

exports.deleteProduct = async function (req, res, next) {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        status: 'error',
        message: 'Product not found.',
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Product deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
};
