/* ============================================================
   BSA Backend — JWT Authentication Middleware
   Protects routes requiring admin access
   ============================================================ */

const jwt = require('jsonwebtoken');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('./asyncHandler');

/**
 * Protect route — requires valid JWT in Authorization header
 */
const protect = asyncHandler(async (req, res, next) => {
  let token;

  // Get token from Authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    throw ApiError.unauthorized('Authentication required. Please login.');
  }

  // Verify token
  const decoded = jwt.verify(token, env.JWT_SECRET);
  req.adminId = decoded.id;
  req.adminEmail = decoded.email;
  next();
});

module.exports = { protect };
