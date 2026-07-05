/* ============================================================
   BSA Backend — API Response Helper
   Standardized JSON response structure
   ============================================================ */

class ApiResponse {
  /**
   * Send a success response
   * @param {object} res - Express response object
   * @param {number} statusCode - HTTP status code
   * @param {string} message - Success message
   * @param {*} data - Response data
   * @param {object} meta - Additional metadata (pagination, etc.)
   */
  static success(res, statusCode, message, data = null, meta = null) {
    const response = {
      success: true,
      message,
    };

    if (data !== null) response.data = data;
    if (meta !== null) response.meta = meta;

    return res.status(statusCode).json(response);
  }

  /**
   * Send a paginated success response
   */
  static paginated(res, message, items, pagination) {
    return res.status(200).json({
      success: true,
      message,
      data: items,
      meta: {
        total: pagination.total,
        page: pagination.page,
        perPage: pagination.perPage,
        totalPages: pagination.totalPages,
      },
    });
  }

  /**
   * Send an error response
   */
  static error(res, statusCode, message, errors = null) {
    const response = {
      success: false,
      message,
    };

    if (errors !== null) response.errors = errors;

    return res.status(statusCode).json(response);
  }
}

module.exports = ApiResponse;
