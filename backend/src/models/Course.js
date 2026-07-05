/* ============================================================
   BSA Backend — Course Model
   ============================================================ */

const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Course name is required'],
      trim: true,
      maxlength: [100, 'Course name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    subjects: {
      type: [String],
      default: [],
    },
    duration: {
      type: String,
      default: '',
      trim: true,
    },
    fee: {
      type: String,
      default: 'Contact for details',
      trim: true,
    },
    icon: {
      type: String,
      default: 'school',
      trim: true,
    },
    featured: {
      type: Boolean,
      default: false,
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

module.exports = mongoose.model('Course', courseSchema);
