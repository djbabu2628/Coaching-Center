/* ============================================================
   BSA Backend — Settings Controller
   ============================================================ */

const asyncHandler = require('../middleware/asyncHandler');
const settingsService = require('../services/settingsService');
const ApiResponse = require('../utils/ApiResponse');
const HTTP = require('../constants/httpStatus');
const MESSAGES = require('../constants/messages');

// GET /api/settings
const getAllSettings = asyncHandler(async (req, res) => {
  const settings = await settingsService.getAll();
  ApiResponse.success(res, HTTP.OK, MESSAGES.FETCHED('Settings'), settings);
});

// GET /api/settings/:group
const getSettingsGroup = asyncHandler(async (req, res) => {
  const { group } = req.params;
  const data = await settingsService.getGroup(group);
  if (data === null) {
    return ApiResponse.error(res, HTTP.NOT_FOUND, MESSAGES.NOT_FOUND('Settings group'));
  }
  ApiResponse.success(res, HTTP.OK, MESSAGES.FETCHED('Settings'), data);
});

// PUT /api/settings/:group
const updateSettingsGroup = asyncHandler(async (req, res) => {
  const { group } = req.params;
  const data = await settingsService.updateGroup(group, req.body);
  if (data === null) {
    return ApiResponse.error(res, HTTP.NOT_FOUND, MESSAGES.NOT_FOUND('Settings group'));
  }
  ApiResponse.success(res, HTTP.OK, MESSAGES.UPDATED('Settings'), data);
});

module.exports = { getAllSettings, getSettingsGroup, updateSettingsGroup };
