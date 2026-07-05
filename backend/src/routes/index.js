/* ============================================================
   BSA Backend — Route Aggregator
   Mounts all resource routes under /api
   ============================================================ */

const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { cloudinaryUpload } = require('../middleware/upload');
const {
  authValidator, courseValidator, facultyValidator,
  resultValidator, testimonialValidator, faqValidator,
  noticeValidator, idParam,
  settingsValidator, galleryValidator, backupValidator,
} = require('../validators');

// Controllers
const authCtrl = require('../controllers/authController');
const settingsCtrl = require('../controllers/settingsController');
const backupCtrl = require('../controllers/backupController');
const {
  courseController, facultyController, resultController,
  galleryController, testimonialController, faqController, noticeController,
} = require('../controllers/resourceControllers');

// ─── Health Check ─────────────────────────────
router.get('/health', (req, res) => {
  res.json({ success: true, message: 'BSA API is running', timestamp: new Date().toISOString() });
});

// ─── Auth Routes ──────────────────────────────
router.post('/auth/login', authValidator.login, validate, authCtrl.login);
router.get('/auth/me', protect, authCtrl.getMe);
router.put('/auth/password', protect, authValidator.changePassword, validate, authCtrl.changePassword);

// ─── Settings Routes (public read, protected write) ───
router.get('/settings', settingsCtrl.getAllSettings);
router.get('/settings/:group', settingsCtrl.getSettingsGroup);
router.put('/settings/:group', protect, settingsValidator.updateGroup, validate, cloudinaryUpload, settingsCtrl.updateSettingsGroup);

// ─── Courses ──────────────────────────────────
router.get('/courses', courseController.getAll);
router.get('/courses/:id', idParam, validate, courseController.getById);
router.post('/courses', protect, courseValidator.create, validate, courseController.create);
router.put('/courses/:id', protect, courseValidator.update, validate, courseController.update);
router.delete('/courses/:id', protect, idParam, validate, courseController.remove);

// ─── Faculty ──────────────────────────────────
router.get('/faculty', facultyController.getAll);
router.get('/faculty/:id', idParam, validate, facultyController.getById);
router.post('/faculty', protect, cloudinaryUpload, facultyValidator.create, validate, facultyController.create);
router.put('/faculty/:id', protect, cloudinaryUpload, facultyValidator.update, validate, facultyController.update);
router.delete('/faculty/:id', protect, cloudinaryUpload, idParam, validate, facultyController.remove);

// ─── Results ──────────────────────────────────
router.get('/results', resultController.getAll);
router.get('/results/query', resultController.query);
router.get('/results/:id', idParam, validate, resultController.getById);
router.post('/results', protect, cloudinaryUpload, resultValidator.create, validate, resultController.create);
router.put('/results/:id', protect, cloudinaryUpload, resultValidator.update, validate, resultController.update);
router.delete('/results/:id', protect, cloudinaryUpload, idParam, validate, resultController.remove);

// ─── Gallery ──────────────────────────────────
router.get('/gallery', galleryController.getAll);
router.post('/gallery', protect, galleryValidator.create, validate, cloudinaryUpload, galleryController.create);
router.delete('/gallery/:id', protect, cloudinaryUpload, idParam, validate, galleryController.remove);

// ─── Testimonials ─────────────────────────────
router.get('/testimonials', testimonialController.getAll);
router.get('/testimonials/:id', idParam, validate, testimonialController.getById);
router.post('/testimonials', protect, cloudinaryUpload, testimonialValidator.create, validate, testimonialController.create);
router.put('/testimonials/:id', protect, cloudinaryUpload, testimonialValidator.update, validate, testimonialController.update);
router.delete('/testimonials/:id', protect, cloudinaryUpload, idParam, validate, testimonialController.remove);

// ─── FAQs ─────────────────────────────────────
router.get('/faqs', faqController.getAll);
router.post('/faqs', protect, faqValidator.create, validate, faqController.create);
router.put('/faqs/:id', protect, faqValidator.update, validate, faqController.update);
router.delete('/faqs/:id', protect, idParam, validate, faqController.remove);

// ─── Notices ──────────────────────────────────
router.get('/notices', noticeController.getAll);
router.post('/notices', protect, noticeValidator.create, validate, noticeController.create);
router.put('/notices/:id', protect, noticeValidator.update, validate, noticeController.update);
router.delete('/notices/:id', protect, idParam, validate, noticeController.remove);

// ─── Backup (all protected) ──────────────────
router.get('/backup/export', protect, backupCtrl.exportData);
router.post('/backup/import', protect, backupValidator.import, validate, backupCtrl.importData);
router.post('/backup/reset', protect, backupCtrl.resetData);

module.exports = router;
