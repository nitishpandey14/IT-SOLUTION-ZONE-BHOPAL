const mongoose = require('mongoose');
const Service = require('../models/Service');
const { invalidatePublicCache, sendPublicCachedJson } = require('../utils/publicCache');

function escapeRegex(value = '') {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

exports.getAllServices = async function (req, res, next) {
  try {
    const activeOnly = req.query.activeOnly === 'true';

    if (activeOnly) {
      return await sendPublicCachedJson(req, res, {
        cacheKey: 'services:active',
        loaderFn: async () => {
          const services = await Service.find({ isActive: { $ne: false } })
            .sort({ order: 1, createdAt: 1 })
            .lean();
          return {
            status: 'success',
            results: services.length,
            data: services,
          };
        },
      });
    }

    const services = await Service.find({}).sort({ order: 1, createdAt: 1 }).lean();
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate');
    return res.status(200).json({
      status: 'success',
      results: services.length,
      data: services,
    });
  } catch (error) {
    return next(error);
  }
};

exports.getService = async function (req, res, next) {
  try {
    const param = req.params.id;
    let service = null;
    if (mongoose.Types.ObjectId.isValid(param)) {
      service = await Service.findById(param);
    }
    if (!service) {
      service = await Service.findOne({ slug: param.toLowerCase() });
    }

    if (!service) {
      return res.status(404).json({
        status: 'error',
        message: 'Service not found.',
      });
    }

    invalidatePublicCache();

    return res.status(200).json({
      status: 'success',
      data: service,
    });
  } catch (error) {
    return next(error);
  }
};

exports.createService = async function (req, res, next) {
  try {
    const title = String(req.body.title || '').trim();
    const description = String(req.body.description || '').trim();
    if (!title || !description) {
      return res.status(400).json({
        status: 'error',
        message: 'Service title and description are required.',
      });
    }

    const duplicate = await Service.findOne({
      title: { $regex: `^${escapeRegex(title)}$`, $options: 'i' },
    });
    if (duplicate) {
      return res.status(409).json({
        status: 'error',
        message: `Service "${duplicate.title}" already exists.`,
      });
    }

    const orderValue = Number(req.body.order);
    const service = await Service.create({
      title,
      shortDescription: String(req.body.shortDescription || '').trim(),
      description,
      icon: String(req.body.icon || '').trim(),
      image: String(req.body.image || '').trim(),
      featureLabel:
        req.body.featureLabel !== undefined
          ? String(req.body.featureLabel).trim() || 'Certified Engineers'
          : 'Certified Engineers',
      features: Array.isArray(req.body.features) ? req.body.features : [],
      order: Number.isFinite(orderValue) ? orderValue : 0,
      isActive: req.body.isActive !== undefined ? Boolean(req.body.isActive) : true,
    });

    invalidatePublicCache();

    return res.status(201).json({
      status: 'success',
      data: service,
    });
  } catch (error) {
    return next(error);
  }
};

exports.updateService = async function (req, res, next) {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({
        status: 'error',
        message: 'Service not found.',
      });
    }

    if (req.body.title !== undefined) {
      const nextTitle = String(req.body.title).trim();
      if (!nextTitle) {
        return res.status(400).json({ status: 'error', message: 'Service title cannot be empty.' });
      }
      const duplicate = await Service.findOne({
        _id: { $ne: service._id },
        title: { $regex: `^${escapeRegex(nextTitle)}$`, $options: 'i' },
      });
      if (duplicate) {
        return res.status(409).json({
          status: 'error',
          message: `Another service titled "${duplicate.title}" already exists.`,
        });
      }
      service.title = nextTitle;
    }

    if (req.body.shortDescription !== undefined) {
      service.shortDescription = String(req.body.shortDescription).trim();
    }
    if (req.body.description !== undefined) {
      const nextDesc = String(req.body.description).trim();
      if (!nextDesc) {
        return res.status(400).json({
          status: 'error',
          message: 'Service description cannot be empty.',
        });
      }
      service.description = nextDesc;
    }
    if (req.body.icon !== undefined) {
      service.icon = String(req.body.icon).trim();
    }
    if (req.body.image !== undefined) {
      service.image = String(req.body.image).trim();
    }
    if (req.body.featureLabel !== undefined) {
      service.featureLabel = String(req.body.featureLabel).trim() || 'Certified Engineers';
    }
    if (req.body.features !== undefined) {
      service.features = Array.isArray(req.body.features) ? req.body.features : [];
    }
    if (req.body.order !== undefined) {
      const orderValue = Number(req.body.order);
      service.order = Number.isFinite(orderValue) ? orderValue : 0;
    }
    if (req.body.isActive !== undefined) {
      service.isActive = Boolean(req.body.isActive);
    }

    await service.save();
    invalidatePublicCache();

    return res.status(200).json({
      status: 'success',
      data: service,
    });
  } catch (error) {
    return next(error);
  }
};

exports.deleteService = async function (req, res, next) {
  try {
    const service = await Service.findByIdAndDelete(req.params.id);

    if (!service) {
      return res.status(404).json({
        status: 'error',
        message: 'Service not found.',
      });
    }

    invalidatePublicCache();

    return res.status(200).json({
      status: 'success',
      message: 'Service deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
};
