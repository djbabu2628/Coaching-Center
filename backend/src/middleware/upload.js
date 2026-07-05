/* ============================================================
   BSA Backend — File Upload Middleware
   Multer memory storage configuration and Cloudinary v2 helper
   ============================================================ */

const multer = require('multer');
const ApiError = require('../utils/ApiError');
const cloudinary = require('../config/cloudinary');
const Faculty = require('../models/Faculty');
const Result = require('../models/Result');
const Testimonial = require('../models/Testimonial');
const Gallery = require('../models/Gallery');
const Settings = require('../models/Settings');

// 1. Multer Memory Storage Configuration
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(ApiError.badRequest('Invalid image type. Only JPG, JPEG, PNG, and WEBP are allowed.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max limit
  },
});

// Helper: Check if a string is a base64 image
const isBase64Image = (str) => {
  if (typeof str !== 'string') return false;
  return str.startsWith('data:image/');
};

// Helper: Validate base64 image format, type, and size
const validateBase64Image = (base64Str) => {
  const matches = base64Str.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,/);
  if (!matches) {
    throw ApiError.badRequest('Invalid image format');
  }

  const mimeType = matches[1];
  const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (!allowedMimeTypes.includes(mimeType)) {
    throw ApiError.badRequest('Invalid image type. Only JPG, JPEG, PNG, and WEBP are allowed.');
  }

  const base64Data = base64Str.split(';base64,')[1];
  if (!base64Data) {
    throw ApiError.badRequest('Invalid base64 payload');
  }

  const sizeInBytes = Buffer.from(base64Data, 'base64').length;
  if (sizeInBytes > 5 * 1024 * 1024) {
    throw ApiError.badRequest('Image must be under 5MB');
  }
};

// Helper: Map Request path to Mongoose model and image fields
const getModelAndFieldsFromPath = (originalUrl) => {
  const path = originalUrl.toLowerCase();
  if (path.includes('/faculty')) return { model: Faculty, fields: ['photo'] };
  if (path.includes('/results')) return { model: Result, fields: ['photo'] };
  if (path.includes('/testimonials')) return { model: Testimonial, fields: ['photo'] };
  if (path.includes('/gallery')) return { model: Gallery, fields: ['image'] };
  if (path.includes('/settings')) return { model: Settings, fields: ['institute.logo', 'institute.heroImage', 'seo.ogImage'] };
  return null;
};

// Helper to retrieve nested document values safely
const getNestedValue = (obj, path) => {
  return path.split('.').reduce((acc, part) => acc && acc[part], obj);
};

// 2. Cloudinary Upload & Auto-Deletion Middleware
const cloudinaryUpload = async (req, res, next) => {
  try {
    // A. Handle file from multer memory storage if present (multipart)
    if (req.file) {
      // Validate file type and size manually to ensure consistency
      const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!allowedMimeTypes.includes(req.file.mimetype)) {
        return next(ApiError.badRequest('Invalid image type. Only JPG, JPEG, PNG, and WEBP are allowed.'));
      }
      if (req.file.size > 5 * 1024 * 1024) {
        return next(ApiError.badRequest('Image must be under 5MB'));
      }

      const result = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: 'bsa' },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );
        stream.end(req.file.buffer);
      });

      const fieldName = req.file.fieldname || 'photo';
      req.body[fieldName] = result.secure_url;
      req.body[`${fieldName}_public_id`] = result.public_id;
    }

    // B. Handle base64 images in body (JSON payloads)
    const imageFields = ['photo', 'image', 'logo', 'heroImage', 'ogImage'];
    for (const field of imageFields) {
      if (req.body && req.body[field] && isBase64Image(req.body[field])) {
        const base64Str = req.body[field];

        // Perform type and size validation
        validateBase64Image(base64Str);

        // Upload directly to Cloudinary
        const result = await cloudinary.uploader.upload(base64Str, {
          folder: 'bsa',
        });

        // Store secure URL and public_id back to req.body
        req.body[field] = result.secure_url;
        req.body[`${field}_public_id`] = result.public_id;
      }
    }

    // C. Delete old images on update / delete
    const mapping = getModelAndFieldsFromPath(req.originalUrl);
    if (mapping) {
      const { model, fields } = mapping;

      // Handle DELETE: Destroy associated image on Cloudinary
      if (req.method === 'DELETE' && req.params.id) {
        const doc = await model.findById(req.params.id);
        if (doc) {
          for (const field of fields) {
            const publicIdField = `${field}_public_id`;
            let publicId = null;

            if (field.includes('.')) {
              // Nested field, e.g. institute.logo -> institute.logo_public_id
              publicId = getNestedValue(doc, `${field}_public_id`);
            } else {
              publicId = doc[publicIdField];
            }

            if (publicId) {
              await cloudinary.uploader.destroy(publicId);
            }
          }
        }
      }

      // Handle PUT: Destroy old image if it is replaced or cleared
      if (req.method === 'PUT') {
        if (req.params.id) {
          // Normal resource models (Faculty, Result, Testimonial)
          const doc = await model.findById(req.params.id);
          if (doc) {
            for (const field of fields) {
              const publicIdField = `${field}_public_id`;
              const oldPublicId = doc[publicIdField];
              const newPublicId = req.body[publicIdField];
              const isCleared = req.body[field] === '' || req.body[field] === null;

              if (oldPublicId && (oldPublicId !== newPublicId || isCleared)) {
                await cloudinary.uploader.destroy(oldPublicId);
                if (isCleared) {
                  req.body[publicIdField] = '';
                }
              }
            }
          }
        } else if (req.originalUrl.toLowerCase().includes('/settings/')) {
          // Settings group updates (e.g., /api/settings/institute)
          const group = req.params.group;
          const settings = await Settings.getSettings();
          if (settings && settings[group]) {
            if (group === 'institute') {
              const fieldsToInspect = ['logo', 'heroImage'];
              for (const f of fieldsToInspect) {
                const publicIdField = `${f}_public_id`;
                const oldPublicId = settings.institute[publicIdField];
                const newPublicId = req.body[publicIdField];
                const isCleared = req.body[f] === '' || req.body[f] === null;

                if (oldPublicId && (oldPublicId !== newPublicId || isCleared)) {
                  await cloudinary.uploader.destroy(oldPublicId);
                  if (isCleared) {
                    req.body[publicIdField] = '';
                  }
                }
              }
            } else if (group === 'seo') {
              const f = 'ogImage';
              const publicIdField = `${f}_public_id`;
              const oldPublicId = settings.seo[publicIdField];
              const newPublicId = req.body[publicIdField];
              const isCleared = req.body[f] === '' || req.body[f] === null;

              if (oldPublicId && (oldPublicId !== newPublicId || isCleared)) {
                await cloudinary.uploader.destroy(oldPublicId);
                if (isCleared) {
                  req.body[publicIdField] = '';
                }
              }
            }
          }
        }
      }
    }

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  upload,
  cloudinaryUpload,
};
