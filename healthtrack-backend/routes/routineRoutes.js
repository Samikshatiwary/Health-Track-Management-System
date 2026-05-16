const express = require('express');
const router = express.Router();
const {
  getActivePlan,
  generatePlan,
  archivePlan,
  getTodayCheckin,
  updateCheckinItem,
  getCheckinHistory,
} = require('../controllers/routineController');
const { protect } = require('../middleware/auth');
const resolveProfile = require('../middleware/resolveProfile');

router.get('/plan', protect, resolveProfile(), getActivePlan);
router.post('/plan', protect, resolveProfile(true), generatePlan);
router.put('/plan/:id/archive', protect, resolveProfile(true), archivePlan);

router.get('/today', protect, resolveProfile(), getTodayCheckin);
router.put('/checkin/:id/item', protect, resolveProfile(true), updateCheckinItem);
router.get('/history', protect, resolveProfile(), getCheckinHistory);

module.exports = router;
