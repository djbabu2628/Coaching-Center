/* ============================================================
   BSA Backend — Resource Controllers
   Uses the generic CRUD factory for each resource
   ============================================================ */

const createCrudController = require('./crudController');
const {
  courseService, facultyService, resultService,
  galleryService, testimonialService, faqService, noticeService,
} = require('../services/resourceServices');

const courseController = createCrudController(courseService, 'Course');
const facultyController = createCrudController(facultyService, 'Faculty');
const resultController = createCrudController(resultService, 'Student Result');
const galleryController = createCrudController(galleryService, 'Gallery Image');
const testimonialController = createCrudController(testimonialService, 'Testimonial');
const faqController = createCrudController(faqService, 'FAQ');
const noticeController = createCrudController(noticeService, 'Notice');

module.exports = {
  courseController,
  facultyController,
  resultController,
  galleryController,
  testimonialController,
  faqController,
  noticeController,
};
