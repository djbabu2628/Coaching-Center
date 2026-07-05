/* ============================================================
   BSA Backend — Global Error Handler
   Catches all errors, returns proper JSON responses
   ============================================================ */

const env = require('../config/env');
const ApiResponse = require('../utils/ApiResponse');
const HTTP = require('../constants/httpStatus');

function errorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || HTTP.INTERNAL_SERVER;
  let message = err.message || 'Internal server error';
  let errors = err.errors || null;

  // Multer file upload errors mapping
  if (err.code === 'LIMIT_FILE_SIZE') {
    statusCode = HTTP.BAD_REQUEST;
    message = 'File size exceeds the 5MB limit';
  } else if (err.name === 'MulterError') {
    statusCode = HTTP.BAD_REQUEST;
    message = err.message;
  }

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    statusCode = HTTP.BAD_REQUEST;
    message = 'Invalid ID format';
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    statusCode = HTTP.CONFLICT;
    const field = Object.keys(err.keyValue || {})[0];
    message = `Duplicate value for '${field}'`;
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = HTTP.UNPROCESSABLE;
    message = 'Validation failed';
    errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = HTTP.UNAUTHORIZED;
    message = 'Invalid token';
  }
  if (err.name === 'TokenExpiredError') {
    statusCode = HTTP.UNAUTHORIZED;
    message = 'Session expired. Please login again.';
  }

  // Log in development
  if (env.isDev) {
    console.error('❌ Error:', {
      message,
      statusCode,
      stack: err.stack,
    });
  }

  return ApiResponse.error(res, statusCode, message, errors);
}

module.exports = errorHandler;
