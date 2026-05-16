const express = require('express');
const router = express.Router();
const {
  logCheck,
  listChecks,
  deleteCheck,
  summary,
} = require('../controllers/footCareController');
const { protect } = require('../middleware/auth');
const resolveProfile = require('../middleware/resolveProfile');

router.get('/summary', protect, resolveProfile(), summary);
router.post('/', protect, resolveProfile(true), logCheck);
router.get('/', protect, resolveProfile(), listChecks);
router.delete('/:id', protect, resolveProfile(true), deleteCheck);

module.exports = router;
