/* ============================================================
   BSA Backend — Resource-Specific Service Exports
   Each uses the generic CRUD factory + any custom methods
   ============================================================ */

const createCrudService = require('./crudService');
const Course = require('../models/Course');
const Faculty = require('../models/Faculty');
const Result = require('../models/Result');
const Gallery = require('../models/Gallery');
const Testimonial = require('../models/Testimonial');
const Faq = require('../models/Faq');
const Notice = require('../models/Notice');

const courseService = createCrudService(Course, 'Course');
const facultyService = createCrudService(Faculty, 'Faculty');
const galleryService = createCrudService(Gallery, 'Gallery Image');
const testimonialService = createCrudService(Testimonial, 'Testimonial');
const faqService = createCrudService(Faq, 'FAQ');
const noticeService = createCrudService(Notice, 'Notice');

// Results service with search/filter/sort overrides
const resultService = {
  ...createCrudService(Result, 'Student Result'),

  /**
   * Query results with full search, filter, sort, paginate
   * Overrides the generic query to add result-specific search fields
   */
  async query(queryParams) {
    return createCrudService(Result, 'Student Result').query(
      queryParams,
      ['name', 'course', 'rank', 'description'],
      ['percentage', 'name', 'year', 'createdAt']
    );
  },
};

module.exports = {
  courseService,
  facultyService,
  resultService,
  galleryService,
  testimonialService,
  faqService,
  noticeService,
};
