/* ============================================================
   BSA Backend — Generic CRUD Service Factory
   Reusable CRUD operations for any Mongoose model
   ============================================================ */

const ApiError = require('../utils/ApiError');
const { isValidObjectId, parsePagination, parseSort, buildSearchFilter } = require('../utils/helpers');

/**
 * Create a CRUD service for a given Mongoose model
 * @param {mongoose.Model} Model
 * @param {string} resourceName - Human-readable name (e.g., 'Course')
 * @returns {object} CRUD methods
 */
function createCrudService(Model, resourceName) {
  return {
    /**
     * Get all items (no pagination)
     */
    async getAll(sortField = 'order') {
      return Model.find().sort({ [sortField]: 1, createdAt: -1 });
    },

    /**
     * Get items with search, filter, sort, pagination
     */
    async query(queryParams, searchFields = ['name'], allowedSortFields = ['createdAt']) {
      const { page, perPage, skip } = parsePagination(queryParams);
      const sort = parseSort(queryParams, allowedSortFields);

      // Build filter
      let filter = {};

      // Search
      if (queryParams.search) {
        Object.assign(filter, buildSearchFilter(queryParams.search, searchFields));
      }

      // Dynamic filters (e.g., course=NEET, year=2024)
      const excludeFields = ['search', 'page', 'perPage', 'sortBy', 'sortOrder'];
      for (const [key, value] of Object.entries(queryParams)) {
        if (excludeFields.includes(key) || !value || value === 'all') continue;
        // Only filter on fields that exist in the schema
        if (Model.schema.path(key)) {
          filter[key] = value;
        }
      }

      const [items, total] = await Promise.all([
        Model.find(filter).sort(sort).skip(skip).limit(perPage),
        Model.countDocuments(filter),
      ]);

      return {
        items,
        total,
        page,
        perPage,
        totalPages: Math.ceil(total / perPage) || 1,
      };
    },

    /**
     * Get a single item by ID
     */
    async getById(id) {
      if (!isValidObjectId(id)) {
        throw ApiError.badRequest('Invalid ID format');
      }
      const item = await Model.findById(id);
      if (!item) {
        throw ApiError.notFound(resourceName);
      }
      return item;
    },

    /**
     * Create a new item
     */
    async create(data) {
      return Model.create(data);
    },

    /**
     * Update an item by ID
     */
    async update(id, data) {
      if (!isValidObjectId(id)) {
        throw ApiError.badRequest('Invalid ID format');
      }
      const item = await Model.findByIdAndUpdate(id, data, {
        new: true,
        runValidators: true,
      });
      if (!item) {
        throw ApiError.notFound(resourceName);
      }
      return item;
    },

    /**
     * Delete an item by ID
     */
    async remove(id) {
      if (!isValidObjectId(id)) {
        throw ApiError.badRequest('Invalid ID format');
      }
      const item = await Model.findByIdAndDelete(id);
      if (!item) {
        throw ApiError.notFound(resourceName);
      }
      return item;
    },

    /**
     * Delete all items (for reset)
     */
    async removeAll() {
      return Model.deleteMany({});
    },

    /**
     * Insert many items (for seeding/import)
     */
    async insertMany(items) {
      return Model.insertMany(items);
    },
  };
}

module.exports = createCrudService;
