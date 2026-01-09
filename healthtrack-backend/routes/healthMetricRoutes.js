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


router.post('/', protect, addHealthMetric);

router.get('/', protect, getHealthMetrics);

router.get('/statistics', protect, getHealthStatistics);

router.post('/calculate-bmi', protect, getBMI);

router.get('/:id', protect, getHealthMetric);

router.put('/:id', protect, updateHealthMetric);

router.delete('/:id', protect, deleteHealthMetric);

module.exports = router;