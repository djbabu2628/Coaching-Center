/* ============================================================
   BSA Backend — Auth Controller
   Login, profile, password change
   ============================================================ */

const asyncHandler = require('../middleware/asyncHandler');
const authService = require('../services/authService');
const ApiResponse = require('../utils/ApiResponse');
const HTTP = require('../constants/httpStatus');
const MESSAGES = require('../constants/messages');

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const result = await authService.login(email, password);
  ApiResponse.success(res, HTTP.OK, MESSAGES.LOGIN_SUCCESS, result);
});

// GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  const admin = await authService.getMe(req.adminId);
  ApiResponse.success(res, HTTP.OK, MESSAGES.FETCHED('Profile'), admin);
});

// PUT /api/auth/password
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  await authService.changePassword(req.adminId, currentPassword, newPassword);
  ApiResponse.success(res, HTTP.OK, MESSAGES.PASSWORD_CHANGED);
});

module.exports = { login, getMe, changePassword };
