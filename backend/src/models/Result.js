/* ============================================================
   BSA Backend — Student Result Model
   ============================================================ */

const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    course: {
      type: String,
      required: [true, 'Course is required'],
      trim: true,
    },
    marks: {
      type: String,
      required: [true, 'Marks are required'],
      trim: true,
    },
    percentage: {
      type: Number,
      required: [true, 'Percentage is required'],
      min: [0, 'Percentage cannot be negative'],
      max: [100, 'Percentage cannot exceed 100'],
    },
    rank: {
      type: String,
      default: '',
      trim: true,
    },
    year: {
      type: Number,
      required: [true, 'Year is required'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    photo: {
      type: String,
      default: '',
    },
    photo_public_id: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for common queries
resultSchema.index({ course: 1 });
resultSchema.index({ year: -1 });
resultSchema.index({ percentage: -1 });
resultSchema.index({ name: 'text', course: 'text', rank: 'text', description: 'text' });

module.exports = mongoose.model('Result', resultSchema);
