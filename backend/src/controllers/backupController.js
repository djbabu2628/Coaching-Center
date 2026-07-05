/* ============================================================
   BSA Backend — Backup Controller
   ============================================================ */

const asyncHandler = require('../middleware/asyncHandler');
const backupService = require('../services/backupService');
const ApiResponse = require('../utils/ApiResponse');
const HTTP = require('../constants/httpStatus');
const MESSAGES = require('../constants/messages');

// GET /api/backup/export
const exportData = asyncHandler(async (req, res) => {
  const data = await backupService.exportAll();
  ApiResponse.success(res, HTTP.OK, MESSAGES.EXPORT_SUCCESS, data);
});

// POST /api/backup/import
const importData = asyncHandler(async (req, res) => {
  await backupService.importAll(req.body);
  ApiResponse.success(res, HTTP.OK, MESSAGES.IMPORT_SUCCESS);
});

// POST /api/backup/reset
const resetData = asyncHandler(async (req, res) => {
  await backupService.resetAll();
  ApiResponse.success(res, HTTP.OK, MESSAGES.RESET_SUCCESS);
});

module.exports = { exportData, importData, resetData };
