/* ============================================================
   BSA Backend — Notice Model
   ============================================================ */

const mongoose = require('mongoose');

const noticeSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: [true, 'Notice text is required'],
      trim: true,
      maxlength: [500, 'Notice cannot exceed 500 characters'],
    },
    active: {
      type: Boolean,
      default: true,
    },
    date: {
      type: String,
      default: () => new Date().toISOString().slice(0, 10),
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Notice', noticeSchema);
