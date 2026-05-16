const express = require('express');
const router = express.Router();
const {
  addHealthMetric,
  getHealthMetrics,
  getHealthMetric,
  updateHealthMetric,
  deleteHealthMetric,
  getBMI,
  getHealthStatistics,
} = require('../controllers/healthMetricController');
const { protect } = require('../middleware/auth');
const resolveProfile = require('../middleware/resolveProfile');


router.post('/', protect, resolveProfile(true), addHealthMetric);

router.get('/', protect, resolveProfile(), getHealthMetrics);

router.get('/statistics', protect, resolveProfile(), getHealthStatistics);

router.post('/calculate-bmi', protect, getBMI);

router.get('/:id', protect, resolveProfile(), getHealthMetric);

router.put('/:id', protect, resolveProfile(true), updateHealthMetric);

router.delete('/:id', protect, resolveProfile(true), deleteHealthMetric);

module.exports = router;