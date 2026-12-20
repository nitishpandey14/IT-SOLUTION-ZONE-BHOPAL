const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const mongoose = require('mongoose');
const Media = require('../models/Media');
const {
  isCloudinaryConfigured,
  uploadToCloudinary,
  deleteFromCloudinary,
} = require('../utils/cloudStorage');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
]);

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg']);

function inferMimeType(filename, fallback = 'image/png') {
  const ext = path.extname(String(filename || '')).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.gif') return 'image/gif';
  if (ext === '.svg') return 'image/svg+xml';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  return fallback;
}

const upload = multer({
  storage: multer.memoryStorage(),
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
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({
        status: 'error',
        message: 'Please attach an image file under the "image" field.',
      });
    }

    const ext = path.extname(req.file.originalname || '').toLowerCase();
    const safeExt = ALLOWED_EXTENSIONS.has(ext) ? ext : '.png';
    const generatedFilename = `img-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`;
    const category = req.body.category || 'general';
    const title = String(req.body.title || req.file.originalname || 'Uploaded Image').trim();

    let media;

    if (isCloudinaryConfigured()) {
      const cloudResult = await uploadToCloudinary({
        buffer: req.file.buffer,
        mimetype: req.file.mimetype,
        originalname: generatedFilename,
        folder: `itsolutionzone/${category}`,
      });

      media = await Media.create({
        title,
        filename: generatedFilename,
        url: cloudResult.url,
        mimeType: req.file.mimetype,
        size: cloudResult.bytes || req.file.size,
        category,
        storageType: 'cloudinary',
        cloudPublicId: cloudResult.publicId,
        uploadedBy: req.admin?._id || null,
      });
    } else {
      const mediaId = new mongoose.Types.ObjectId();
      const persistentUrl = `/api/v1/images/${mediaId}/file`;

      media = await Media.create({
        _id: mediaId,
        title,
        filename: generatedFilename,
        url: persistentUrl,
        mimeType: req.file.mimetype || inferMimeType(generatedFilename),
        size: req.file.size,
        category,
        storageType: 'mongodb',
        data: req.file.buffer,
        uploadedBy: req.admin?._id || null,
      });
    }

    const safeMedia = media.toObject();
    delete safeMedia.data;

    return res.status(201).json({
      status: 'success',
      url: safeMedia.url,
      data: safeMedia,
    });
  } catch (error) {
    return next(error);
  }
};

exports.getImageFile = async function (req, res, next) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ status: 'error', message: 'Image file not found.' });
    }

    const media = await Media.findById(req.params.id).select('+data mimeType url filename storageType');
    if (!media) {
      return res.status(404).json({ status: 'error', message: 'Image file not found.' });
    }

    if (media.data && media.data.length > 0) {
      res.set('Content-Type', media.mimeType || inferMimeType(media.filename));
      res.set('Cache-Control', 'public, max-age=31536000, immutable');
      res.set('Cross-Origin-Resource-Policy', 'cross-origin');
      return res.status(200).send(media.data);
    }

    if (media.url && (media.url.startsWith('http://') || media.url.startsWith('https://'))) {
      return res.redirect(302, media.url);
    }

    if (media.filename) {
      const localPath = path.join(UPLOAD_DIR, path.basename(media.filename));
      if (fs.existsSync(localPath)) {
        res.set('Cache-Control', 'public, max-age=86400');
        res.set('Cross-Origin-Resource-Policy', 'cross-origin');
        return res.sendFile(localPath);
      }
    }

    return res.status(404).json({ status: 'error', message: 'Image binary data not found.' });
  } catch (error) {
    return next(error);
  }
};

exports.serveUploadFallback = async function (req, res, next) {
  try {
    const safeFilename = path.basename(String(req.params.filename || ''));
    if (!safeFilename) return next();

    const media = await Media.findOne({ filename: safeFilename }).select('+data mimeType url filename');
    if (!media) {
      return next();
    }

    if (media.data && media.data.length > 0) {
      res.set('Content-Type', media.mimeType || inferMimeType(media.filename));
      res.set('Cache-Control', 'public, max-age=31536000, immutable');
      res.set('Cross-Origin-Resource-Policy', 'cross-origin');
      return res.status(200).send(media.data);
    }

    if (media.url && (media.url.startsWith('http://') || media.url.startsWith('https://'))) {
      return res.redirect(302, media.url);
    }

    return next();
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

    if (media.storageType === 'cloudinary' && media.cloudPublicId) {
      try {
        await deleteFromCloudinary(media.cloudPublicId);
      } catch (cloudErr) {
        console.warn('Cloudinary cleanup warning:', cloudErr.message);
      }
    }

    if (media.filename) {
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
