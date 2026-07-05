/* ============================================================
   BSA Backend — Generic CRUD Controller Factory
   Creates standard CRUD route handlers for any service
   ============================================================ */

const asyncHandler = require('../middleware/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const HTTP = require('../constants/httpStatus');
const MESSAGES = require('../constants/messages');

/**
 * Create standard CRUD controllers for a resource
 * @param {object} service - Service with getAll/query/getById/create/update/remove
 * @param {string} resourceName - Display name (e.g., 'Course')
 */
function createCrudController(service, resourceName) {
  return {
    // GET /api/{resource}
    getAll: asyncHandler(async (req, res) => {
      const items = await service.getAll();
      ApiResponse.success(res, HTTP.OK, MESSAGES.FETCHED(resourceName + 's'), items);
    }),

    // GET /api/{resource}/query
    query: asyncHandler(async (req, res) => {
      const result = await service.query(req.query);
      ApiResponse.paginated(res, MESSAGES.FETCHED(resourceName + 's'), result.items, {
        total: result.total,
        page: result.page,
        perPage: result.perPage,
        totalPages: result.totalPages,
      });
    }),

    // GET /api/{resource}/:id
    getById: asyncHandler(async (req, res) => {
      const item = await service.getById(req.params.id);
      ApiResponse.success(res, HTTP.OK, MESSAGES.FETCHED(resourceName), item);
    }),

    // POST /api/{resource}
    create: asyncHandler(async (req, res) => {
      const item = await service.create(req.body);
      ApiResponse.success(res, HTTP.CREATED, MESSAGES.CREATED(resourceName), item);
    }),

    // PUT /api/{resource}/:id
    update: asyncHandler(async (req, res) => {
      const item = await service.update(req.params.id, req.body);
      ApiResponse.success(res, HTTP.OK, MESSAGES.UPDATED(resourceName), item);
    }),

    // DELETE /api/{resource}/:id
    remove: asyncHandler(async (req, res) => {
      await service.remove(req.params.id);
      ApiResponse.success(res, HTTP.OK, MESSAGES.DELETED(resourceName));
    }),
  };
}

module.exports = createCrudController;
