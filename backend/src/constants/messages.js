/* ============================================================
   BSA Backend — Response Messages
   Standardized messages for API responses
   ============================================================ */

const MESSAGES = {
  // Auth
  LOGIN_SUCCESS: 'Login successful',
  LOGIN_FAILED: 'Invalid email or password',
  LOGOUT_SUCCESS: 'Logged out successfully',
  UNAUTHORIZED: 'Authentication required. Please login.',
  FORBIDDEN: 'You do not have permission to perform this action',
  TOKEN_EXPIRED: 'Session expired. Please login again.',
  PASSWORD_CHANGED: 'Password changed successfully',
  PASSWORD_WRONG: 'Current password is incorrect',

  // CRUD
  CREATED: (resource) => `${resource} created successfully`,
  UPDATED: (resource) => `${resource} updated successfully`,
  DELETED: (resource) => `${resource} deleted successfully`,
  FETCHED: (resource) => `${resource} fetched successfully`,
  NOT_FOUND: (resource) => `${resource} not found`,
  ALREADY_EXISTS: (resource) => `${resource} already exists`,

  // Validation
  VALIDATION_ERROR: 'Validation failed',
  INVALID_ID: 'Invalid ID format',

  // Server

  SERVER_ERROR: 'Internal server error',
  RATE_LIMIT: 'Too many requests. Please try again later.',

  // Backup
  EXPORT_SUCCESS: 'Data exported successfully',
  IMPORT_SUCCESS: 'Data imported successfully',
  RESET_SUCCESS: 'Data reset to defaults successfully',

  // Health
  HEALTH_OK: 'BSA API is running',
};

module.exports = MESSAGES;
