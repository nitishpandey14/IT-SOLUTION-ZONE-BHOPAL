const mongoose = require('mongoose');

const mediaSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      trim: true,
      default: 'Untitled Image',
    },
    filename: {
      type: String,
      trim: true,
      default: '',
    },
    url: {
      type: String,
      required: [true, 'Image URL is required'],
      trim: true,
    },
    mimeType: {
      type: String,
      default: '',
    },
    size: {
      type: Number,
      default: 0,
    },
    category: {
      type: String,
      enum: ['product', 'category', 'partner', 'banner', 'general'],
      default: 'general',
    },
    storageType: {
      type: String,
      enum: ['mongodb', 'cloudinary', 'local', 'external'],
      default: 'mongodb',
    },
    cloudPublicId: {
      type: String,
      trim: true,
      default: '',
    },
    data: {
      type: Buffer,
      select: false,
      default: undefined,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

mediaSchema.index({ category: 1, createdAt: -1 });
mediaSchema.index({ filename: 1 });

module.exports = mongoose.model('Media', mediaSchema);
