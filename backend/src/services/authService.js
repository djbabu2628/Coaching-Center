/* ============================================================
   BSA Backend — Auth Service
   Business logic for authentication
   ============================================================ */

const jwt = require('jsonwebtoken');
const env = require('../config/env');
const Admin = require('../models/Admin');
const ApiError = require('../utils/ApiError');

/**
 * Generate JWT token
 */
function generateToken(admin) {
  return jwt.sign(
    { id: admin._id, email: admin.email },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRE }
  );
}

/**
 * Login admin with email and password
 */
async function login(email, password) {
  const admin = await Admin.findOne({ email }).select('+password');
  if (!admin) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  const isMatch = await admin.comparePassword(password);
  if (!isMatch) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  const token = generateToken(admin);
  return {
    token,
    admin: {
      id: admin._id,
      email: admin.email,
      name: admin.name,
    },
  };
}

/**
 * Get current admin profile
 */
async function getMe(adminId) {
  const admin = await Admin.findById(adminId);
  if (!admin) {
    throw ApiError.notFound('Admin');
  }
  return admin;
}

/**
 * Change admin password
 */
async function changePassword(adminId, currentPassword, newPassword) {
  const admin = await Admin.findById(adminId).select('+password');
  if (!admin) {
    throw ApiError.notFound('Admin');
  }

  const isMatch = await admin.comparePassword(currentPassword);
  if (!isMatch) {
    throw ApiError.badRequest('Current password is incorrect');
  }

  admin.password = newPassword;
  await admin.save();
  return true;
}

module.exports = { login, getMe, changePassword };
