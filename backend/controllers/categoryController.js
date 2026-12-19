const mongoose = require('mongoose');
const Category = require('../models/Category');
const Product = require('../models/Product');

function escapeRegex(value = '') {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

exports.getAllCategories = async function (req, res, next) {
  try {
    const filter = {};
    if (req.query.activeOnly === 'true') {
      filter.isActive = { $ne: false };
    }

    const [categories, productCounts] = await Promise.all([
      Category.find(filter).sort({ order: 1, name: 1 }),
      Product.aggregate([
        { $match: { isActive: { $ne: false } } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map(productCounts.map((item) => [item._id, item.count]));
    const enriched = categories.map((cat) => ({
      ...cat.toObject(),
      productCount: countMap.get(cat.name) || 0,
    }));

    return res.status(200).json({
      status: 'success',
      results: enriched.length,
      data: enriched,
    });
  } catch (error) {
    return next(error);
  }
};

exports.getCategory = async function (req, res, next) {
  try {
    const param = req.params.id;
    let category = null;
    if (mongoose.Types.ObjectId.isValid(param)) {
      category = await Category.findById(param);
    }
    if (!category) {
      category = await Category.findOne({ slug: param.toLowerCase() });
    }

    if (!category) {
      return res.status(404).json({
        status: 'error',
        message: 'Category not found.',
      });
    }

    const productCount = await Product.countDocuments({
      category: category.name,
      isActive: { $ne: false },
    });

    return res.status(200).json({
      status: 'success',
      data: { ...category.toObject(), productCount },
    });
  } catch (error) {
    return next(error);
  }
};

exports.createCategory = async function (req, res, next) {
  try {
    const name = String(req.body.name || '').trim();
    if (!name) {
      return res.status(400).json({ status: 'error', message: 'Category name is required.' });
    }

    const duplicate = await Category.findOne({
      name: { $regex: `^${escapeRegex(name)}$`, $options: 'i' },
    });
    if (duplicate) {
      return res.status(409).json({
        status: 'error',
        message: `Category "${duplicate.name}" already exists.`,
      });
    }

    const orderValue = Number(req.body.order);
    const category = await Category.create({
      name,
      description: String(req.body.description || '').trim(),
      icon: String(req.body.icon || '').trim(),
      image: String(req.body.image || '').trim(),
      order: Number.isFinite(orderValue) ? orderValue : 0,
      isActive: req.body.isActive !== undefined ? Boolean(req.body.isActive) : true,
    });

    return res.status(201).json({
      status: 'success',
      data: { ...category.toObject(), productCount: 0 },
    });
  } catch (error) {
    return next(error);
  }
};

exports.updateCategory = async function (req, res, next) {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({
        status: 'error',
        message: 'Category not found.',
      });
    }

    if (req.body.name !== undefined) {
      const nextName = String(req.body.name).trim();
      if (!nextName) {
        return res.status(400).json({ status: 'error', message: 'Category name cannot be empty.' });
      }
      const duplicate = await Category.findOne({
        _id: { $ne: category._id },
        name: { $regex: `^${escapeRegex(nextName)}$`, $options: 'i' },
      });
      if (duplicate) {
        return res.status(409).json({
          status: 'error',
          message: `Another category named "${duplicate.name}" already exists.`,
        });
      }
      category.name = nextName;
    }

    if (req.body.description !== undefined) {
      category.description = String(req.body.description).trim();
    }
    if (req.body.icon !== undefined) {
      category.icon = String(req.body.icon).trim();
    }
    if (req.body.image !== undefined) {
      category.image = String(req.body.image).trim();
    }
    if (req.body.order !== undefined) {
      const orderValue = Number(req.body.order);
      category.order = Number.isFinite(orderValue) ? orderValue : 0;
    }
    if (req.body.isActive !== undefined) {
      category.isActive = Boolean(req.body.isActive);
    }

    await category.save();

    const productCount = await Product.countDocuments({
      category: category.name,
      isActive: { $ne: false },
    });

    return res.status(200).json({
      status: 'success',
      data: { ...category.toObject(), productCount },
    });
  } catch (error) {
    return next(error);
  }
};

exports.deleteCategory = async function (req, res, next) {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({
        status: 'error',
        message: 'Category not found.',
      });
    }

    // Count associated products but never delete or cascade-remove them
    const preservedProductsCount = await Product.countDocuments({ category: category.name });
    await Category.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      status: 'success',
      message: 'Category deleted successfully. Associated products were preserved.',
      preservedProductsCount,
    });
  } catch (error) {
    return next(error);
  }
};
