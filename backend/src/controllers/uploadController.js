/* ============================================================
   BSA Backend — Upload Controller
   Handles direct file uploads to Cloudinary
   ============================================================ */

const cloudinary = require('../config/cloudinary');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../middleware/asyncHandler');

/**
 * Upload single image to Cloudinary
 * Expects file in req.file (parsed by multer)
 */
const uploadImage = asyncHandler(async (req, res, next) => {
  if (!req.file) {
    throw ApiError.badRequest('No file uploaded');
  }

  // Upload image buffer directly to Cloudinary using stream
  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'bsa' },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      }
    );
    stream.end(req.file.buffer);
  });

  res.status(200).json({
    success: true,
    imageUrl: result.secure_url,
    publicId: result.public_id,
  });
});

module.exports = {
  uploadImage,
};
