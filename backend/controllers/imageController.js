const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const Media = require('../models/Media');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
]);

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg']);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const safeExt = ALLOWED_EXTENSIONS.has(ext) ? ext : '.jpg';
    const randomSuffix = crypto.randomBytes(6).toString('hex');
    cb(null, `img-${Date.now()}-${randomSuffix}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED_MIME_TYPES.has(file.mimetype) || !ALLOWED_EXTENSIONS.has(ext)) {
      return cb(new Error('Only JPG, PNG, WebP, GIF, and SVG image files are allowed.'));
    }
    cb(null, true);
  },
});

exports.uploadMiddleware = upload.single('image');

exports.getAllImages = async function (req, res, next) {
  try {
    const filter = {};
    if (req.query.category && req.query.category !== 'all') {
      filter.category = req.query.category;
    }
    const images = await Media.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({
      status: 'success',
      results: images.length,
      data: images,
    });
  } catch (error) {
    return next(error);
  }
};

exports.uploadImage = async function (req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({
        status: 'error',
        message: 'Please attach an image file under the "image" field.',
      });
    }

    const relativeUrl = `/uploads/${req.file.filename}`;
    const media = await Media.create({
      title: String(req.body.title || req.file.originalname || 'Uploaded Image').trim(),
      filename: req.file.filename,
      url: relativeUrl,
      mimeType: req.file.mimetype,
      size: req.file.size,
      category: req.body.category || 'general',
      storageType: 'local',
      uploadedBy: req.admin?._id || null,
    });

    return res.status(201).json({
      status: 'success',
      url: relativeUrl,
      data: media,
    });
  } catch (error) {
    return next(error);
  }
};

exports.registerExternalImage = async function (req, res, next) {
  try {
    const url = String(req.body.url || '').trim();
    if (!url || (!url.startsWith('http://') && !url.startsWith('https://') && !url.startsWith('/'))) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide a valid image URL.',
      });
    }

    const media = await Media.create({
      title: String(req.body.title || 'External Image').trim(),
      filename: path.basename(url.split('?')[0]) || 'external-image',
      url,
      category: req.body.category || 'general',
      storageType: 'external',
      uploadedBy: req.admin?._id || null,
    });

    return res.status(201).json({
      status: 'success',
      data: media,
    });
  } catch (error) {
    return next(error);
  }
};

exports.deleteImage = async function (req, res, next) {
  try {
    const media = await Media.findByIdAndDelete(req.params.id);
    if (!media) {
      return res.status(404).json({
        status: 'error',
        message: 'Image record not found.',
      });
    }

    if (media.storageType === 'local' && media.filename) {
      const targetPath = path.join(UPLOAD_DIR, path.basename(media.filename));
      if (fs.existsSync(targetPath)) {
        fs.unlinkSync(targetPath);
      }
    }

    return res.status(200).json({
      status: 'success',
      message: 'Image deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
};
