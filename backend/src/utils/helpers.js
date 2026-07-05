/* ============================================================
   BSA Backend — Shared Helper Functions
   ============================================================ */

const mongoose = require('mongoose');

/**
 * Check if a string is a valid MongoDB ObjectId
 */
function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

/**
 * Build a pagination object from query params
 * @param {object} query - req.query
 * @returns {{ page: number, perPage: number, skip: number }}
 */
function parsePagination(query) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const perPage = Math.min(100, Math.max(1, parseInt(query.perPage, 10) || 10));
  const skip = (page - 1) * perPage;
  return { page, perPage, skip };
}

/**
 * Build sort object from query params
 * Supports: ?sortBy=percentage&sortOrder=desc
 * @returns {object} Mongoose sort object
 */
function parseSort(query, allowedFields = []) {
  const { sortBy, sortOrder } = query;
  if (!sortBy || !allowedFields.includes(sortBy)) {
    return { createdAt: -1 }; // default: newest first
  }
  return { [sortBy]: sortOrder === 'asc' ? 1 : -1 };
}

/**
 * Build search filter for text fields
 * @param {string} search - Search query string
 * @param {string[]} fields - Fields to search in
 * @returns {object} Mongoose $or filter
 */
function buildSearchFilter(search, fields) {
  if (!search || !search.trim()) return {};
  const regex = new RegExp(search.trim(), 'i');
  return {
    $or: fields.map((field) => ({ [field]: regex })),
  };
}

/**
 * Sanitize a string for safe output
 */
function sanitize(str) {
  if (!str) return '';
  return str.replace(/[<>]/g, '');
}

module.exports = {
  isValidObjectId,
  parsePagination,
  parseSort,
  buildSearchFilter,
  sanitize,
};
