/* ============================================================
   BSA Backend — Validators
   Express-validator rule chains for all resources
   ============================================================ */

const { body, param, query } = require('express-validator');

// ─── Auth ─────────────────────────────────────
const authValidator = {
  login: [
    body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  changePassword: [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword')
      .isLength({ min: 6 })
      .withMessage('New password must be at least 6 characters'),
  ],
};

// ─── Courses ──────────────────────────────────
const courseValidator = {
  create: [
    body('name').trim().notEmpty().withMessage('Course name is required')
      .isLength({ max: 100 }).withMessage('Name cannot exceed 100 characters'),
    body('description').optional().trim().isLength({ max: 500 }),
    body('subjects').optional().isArray(),
    body('duration').optional().trim(),
    body('fee').optional().trim(),
    body('icon').optional().trim(),
    body('featured').optional().isBoolean(),
  ],
  update: [
    param('id').isMongoId().withMessage('Invalid course ID'),
    body('name').optional().trim().notEmpty().withMessage('Course name cannot be empty')
      .isLength({ max: 100 }),
    body('description').optional().trim().isLength({ max: 500 }),
    body('subjects').optional().isArray(),
    body('featured').optional().isBoolean(),
  ],
};

// ─── Faculty ──────────────────────────────────
const facultyValidator = {
  create: [
    body('name').trim().notEmpty().withMessage('Faculty name is required')
      .isLength({ max: 100 }),
    body('subject').trim().notEmpty().withMessage('Subject is required'),
    body('experience').optional().trim(),
    body('bio').optional().trim().isLength({ max: 500 }),
  ],
  update: [
    param('id').isMongoId().withMessage('Invalid faculty ID'),
    body('name').optional().trim().notEmpty().isLength({ max: 100 }),
    body('subject').optional().trim().notEmpty(),
  ],
};

// ─── Results ──────────────────────────────────
const resultValidator = {
  create: [
    body('name').trim().notEmpty().withMessage('Student name is required')
      .isLength({ max: 100 }),
    body('course').trim().notEmpty().withMessage('Course is required'),
    body('marks').trim().notEmpty().withMessage('Marks are required'),
    body('percentage').isFloat({ min: 0, max: 100 }).withMessage('Percentage must be 0-100'),
    body('year').isInt({ min: 2000 }).withMessage('Valid year is required'),
    body('rank').optional().trim(),
    body('description').optional().trim(),
  ],
  update: [
    param('id').isMongoId().withMessage('Invalid result ID'),
    body('name').optional().trim().notEmpty().isLength({ max: 100 }),
    body('course').optional().trim().notEmpty(),
    body('percentage').optional().isFloat({ min: 0, max: 100 }),
    body('year').optional().isInt({ min: 2000 }),
  ],
};

// ─── Testimonials ─────────────────────────────
const testimonialValidator = {
  create: [
    body('name').trim().notEmpty().withMessage('Student name is required'),
    body('text').trim().notEmpty().withMessage('Testimonial text is required')
      .isLength({ max: 1000 }),
    body('course').optional().trim(),
    body('year').optional().isInt({ min: 2000 }),
    body('rating').optional().isInt({ min: 1, max: 5 }),
  ],
  update: [
    param('id').isMongoId().withMessage('Invalid testimonial ID'),
    body('name').optional().trim().notEmpty(),
    body('text').optional().trim().notEmpty().isLength({ max: 1000 }),
    body('rating').optional().isInt({ min: 1, max: 5 }),
  ],
};

// ─── FAQs ─────────────────────────────────────
const faqValidator = {
  create: [
    body('question').trim().notEmpty().withMessage('Question is required')
      .isLength({ max: 300 }),
    body('answer').trim().notEmpty().withMessage('Answer is required')
      .isLength({ max: 1000 }),
  ],
  update: [
    param('id').isMongoId().withMessage('Invalid FAQ ID'),
    body('question').optional().trim().notEmpty().isLength({ max: 300 }),
    body('answer').optional().trim().notEmpty().isLength({ max: 1000 }),
  ],
};

// ─── Notices ──────────────────────────────────
const noticeValidator = {
  create: [
    body('text').trim().notEmpty().withMessage('Notice text is required')
      .isLength({ max: 500 }),
    body('active').optional().isBoolean(),
  ],
  update: [
    param('id').isMongoId().withMessage('Invalid notice ID'),
    body('text').optional().trim().notEmpty().isLength({ max: 500 }),
    body('active').optional().isBoolean(),
  ],
};

// ─── Common ID param ──────────────────────────
const idParam = [
  param('id').isMongoId().withMessage('Invalid ID format'),
];

// ─── Settings ─────────────────────────────────
const settingsValidator = {
  updateGroup: [
    param('group').isIn(['institute', 'social', 'seo', 'theme', 'facilities', 'hero'])
      .withMessage('Invalid settings group'),
    body().custom((value, { req }) => {
      const group = req.params.group;
      if (group === 'institute') {
        if (req.body.name && typeof req.body.name !== 'string') {
          throw new Error('Name must be a string');
        }
        if (req.body.email && !/^\S+@\S+\.\S+$/.test(req.body.email)) {
          throw new Error('Valid email is required');
        }
        if (req.body.established && isNaN(Number(req.body.established))) {
          throw new Error('Established year must be a number');
        }
      } else if (group === 'social') {
        const socialFields = ['youtube', 'instagram', 'facebook', 'twitter', 'whatsapp', 'playStore'];
        for (const field of socialFields) {
          if (req.body[field] && typeof req.body[field] !== 'string') {
            throw new Error(`${field} must be a string`);
          }
        }
      } else if (group === 'seo') {
        if (req.body.title && typeof req.body.title !== 'string') {
          throw new Error('SEO Title must be a string');
        }
      } else if (group === 'theme') {
        const colorFields = ['primary', 'primaryLight', 'secondary', 'secondaryLight', 'accent', 'accentLight'];
        for (const field of colorFields) {
          if (req.body[field] && !/^#[0-9A-Fa-f]{6}$/.test(req.body[field])) {
            throw new Error(`${field} must be a valid hex color code`);
          }
        }
      } else if (group === 'facilities') {
        if (!Array.isArray(req.body)) {
          throw new Error('Facilities must be an array');
        }
      } else if (group === 'hero') {
        if (req.body.title && typeof req.body.title !== 'string') {
          throw new Error('Hero title must be a string');
        }
        if (req.body.stats && !Array.isArray(req.body.stats)) {
          throw new Error('Stats must be an array');
        }
      }
      return true;
    }),
  ],
};

// ─── Gallery ──────────────────────────────────
const galleryValidator = {
  create: [
    body('image').trim().notEmpty().withMessage('Image is required'),
    body('caption').optional().trim().isLength({ max: 200 }).withMessage('Caption cannot exceed 200 characters'),
  ],
};

// ─── Backup ───────────────────────────────────
const backupValidator = {
  import: [
    body().isObject().withMessage('Import data must be a valid JSON object'),
    body('settings').optional().isObject().withMessage('Settings must be a valid object'),
    body('course').optional().isArray().withMessage('Courses must be an array of objects'),
    body('faculty').optional().isArray().withMessage('Faculty must be an array of objects'),
    body('result').optional().isArray().withMessage('Results must be an array of objects'),
    body('gallery').optional().isArray().withMessage('Gallery items must be an array of objects'),
    body('testimonial').optional().isArray().withMessage('Testimonials must be an array of objects'),
    body('faq').optional().isArray().withMessage('FAQs must be an array of objects'),
    body('notice').optional().isArray().withMessage('Notices must be an array of objects'),
  ],
};

module.exports = {
  authValidator,
  courseValidator,
  facultyValidator,
  resultValidator,
  testimonialValidator,
  faqValidator,
  noticeValidator,
  idParam,
  settingsValidator,
  galleryValidator,
  backupValidator,
};
