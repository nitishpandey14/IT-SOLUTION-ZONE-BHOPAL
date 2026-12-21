const mongoose = require('mongoose');

const partnerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Partner name is required'],
      trim: true,
    },
    logo: {
      type: String,
      required: [true, 'Partner logo is required'],
      trim: true,
    },
    category: {
      type: String,
      default: '',
      trim: true,
    },
    website: {
      type: String,
      default: '',
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    order: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

partnerSchema.index({ isActive: 1, order: 1, createdAt: 1 });

module.exports = mongoose.model('Partner', partnerSchema);
