/* ============================================================
   BSA Backend — Gallery Model
   ============================================================ */

const mongoose = require('mongoose');

const gallerySchema = new mongoose.Schema(
  {
    image: {
      type: String, // base64 or URL
      required: [true, 'Image is required'],
    },
    image_public_id: {
      type: String,
      default: '',
    },
    caption: {
      type: String,
      default: '',
      trim: true,
      maxlength: [200, 'Caption cannot exceed 200 characters'],
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Gallery', gallerySchema);
