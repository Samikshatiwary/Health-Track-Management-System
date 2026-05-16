const express = require('express');
const router = express.Router();
const {
  extractFromImage,
  getBiomarkers,
  createLabResults,
  getLabResults,
  getLabResult,
  updateLabResult,
  deleteLabResult,
  getTrend,
} = require('../controllers/labResultController');
const { protect } = require('../middleware/auth');
const resolveProfile = require('../middleware/resolveProfile');
const upload = require('../middleware/upload');

// OCR + parse only — no DB writes
router.post(
  '/extract',
  protect,
  resolveProfile(),
  upload.single('file'),
  extractFromImage
);

router.get('/biomarkers', protect, getBiomarkers);

router.get('/', protect, resolveProfile(), getLabResults);
router.post('/', protect, resolveProfile(true), createLabResults);

router.get('/trends/:biomarker', protect, resolveProfile(), getTrend);

router.get('/:id', protect, resolveProfile(), getLabResult);
router.put('/:id', protect, resolveProfile(true), updateLabResult);
router.delete('/:id', protect, resolveProfile(true), deleteLabResult);

module.exports = router;
