const express = require('express');
const router = express.Router();
const {
  getCatalog,
  logActivity,
  listActivities,
  deleteActivity,
  summary,
} = require('../controllers/ecoController');
const { protect } = require('../middleware/auth');
const resolveProfile = require('../middleware/resolveProfile');

router.get('/catalog', protect, getCatalog);
router.get('/summary', protect, resolveProfile(), summary);
router.post('/', protect, resolveProfile(true), logActivity);
router.get('/', protect, resolveProfile(), listActivities);
router.delete('/:id', protect, resolveProfile(true), deleteActivity);

module.exports = router;
