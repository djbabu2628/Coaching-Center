/* ============================================================
   BSA Backend — Validation Middleware
   Runs express-validator chains and returns errors
   ============================================================ */

const { validationResult } = require('express-validator');
const ApiResponse = require('../utils/ApiResponse');
const HTTP = require('../constants/httpStatus');
const MESSAGES = require('../constants/messages');

/**
 * Middleware that checks for validation errors from express-validator
 * Use after validation chains in route definitions
 */
function validate(req, res, next) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));

    return ApiResponse.error(
      res,
      HTTP.UNPROCESSABLE,
      MESSAGES.VALIDATION_ERROR,
      formattedErrors
    );
  }

  next();
}

module.exports = validate;
