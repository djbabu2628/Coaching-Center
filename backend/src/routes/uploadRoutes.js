/* ============================================================
   BSA Backend — Upload Routes
   ============================================================ */

const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const uploadController = require('../controllers/uploadController');

// POST /api/upload
router.post('/', protect, upload.single('image'), uploadController.uploadImage);

module.exports = router;
