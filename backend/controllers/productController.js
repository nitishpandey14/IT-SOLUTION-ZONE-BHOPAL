const mongoose = require('mongoose');
const Product = require('../models/Product');
const { invalidatePublicCache, sendPublicCachedJson } = require('../utils/publicCache');

function escapeRegex(value = '') {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

exports.getAllProducts = async function (req, res, next) {
  try {
    const activeOnly = req.query.activeOnly === 'true';
    const featured = req.query.featured === 'true';
    const fallbackLatest = req.query.fallbackLatest === 'true';
    const categoryTerm = req.query.category && req.query.category !== 'All' ? String(req.query.category).trim() : '';
    const brandTerm = req.query.brand && req.query.brand !== 'All' ? String(req.query.brand).trim() : '';
    const searchTerm = req.query.search ? String(req.query.search).trim() : '';

    let sortSpec = { createdAt: -1 };
    if (req.query.sort === 'price_asc') sortSpec = { price: 1 };
    else if (req.query.sort === 'price_desc') sortSpec = { price: -1 };
    else if (req.query.sort === 'name') sortSpec = { name: 1 };

    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 100, 1), 500);
    const skip = (page - 1) * limit;

    const buildPayload = async () => {
      const filter = {};
      if (activeOnly) {
        filter.isActive = { $ne: false };
      }
      if (featured) {
        filter.featured = true;
      }
      if (categoryTerm) {
        filter.category = { $regex: escapeRegex(categoryTerm), $options: 'i' };
      }
      if (brandTerm) {
        filter.brand = { $regex: `^${escapeRegex(brandTerm)}$`, $options: 'i' };
      }
      if (searchTerm) {
        const searchRegex = { $regex: escapeRegex(searchTerm), $options: 'i' };
        filter.$or = [
          { name: searchRegex },
          { brand: searchRegex },
          { category: searchRegex },
          { sku: searchRegex },
          { shortDescription: searchRegex },
          { description: searchRegex },
        ];
      }

      let [products, total] = await Promise.all([
        Product.find(filter).sort(sortSpec).skip(skip).limit(limit).lean(),
        Product.countDocuments(filter),
      ]);

      // Collapse featured -> latest fallback into one backend roundtrip when requested
      if (featured && fallbackLatest && products.length === 0) {
        const fallbackFilter = { ...filter };
        delete fallbackFilter.featured;
        [products, total] = await Promise.all([
          Product.find(fallbackFilter).sort(sortSpec).skip(skip).limit(limit).lean(),
          Product.countDocuments(fallbackFilter),
        ]);
      }

      return {
        status: 'success',
        results: products.length,
        total,
        page,
        totalPages: Math.ceil(total / limit) || 1,
        data: products,
      };
    };

    const isCacheablePublicQuery = activeOnly && !searchTerm && page === 1;
    if (isCacheablePublicQuery) {
      const cacheKey = `products:list:${featured}:${fallbackLatest}:${categoryTerm}:${brandTerm}:${req.query.sort || 'newest'}:${limit}`;
      return await sendPublicCachedJson(req, res, {
        cacheKey,
        loaderFn: buildPayload,
      });
    }

    const payload = await buildPayload();
    if (!activeOnly) {
      res.set('Cache-Control', 'no-store, no-cache, must-revalidate');
    }
    return res.status(200).json(payload);
  } catch (error) {
    return next(error);
  }
};

exports.getProduct = async function (req, res, next) {
  try {
    const param = req.params.id;
    let product = null;

    if (mongoose.Types.ObjectId.isValid(param)) {
      product = await Product.findById(param).lean();
    }
    if (!product) {
      product = await Product.findOne({ slug: param.toLowerCase() }).lean();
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
    invalidatePublicCache();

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

    invalidatePublicCache();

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

    invalidatePublicCache();

    return res.status(200).json({
      status: 'success',
      message: 'Product deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
};
