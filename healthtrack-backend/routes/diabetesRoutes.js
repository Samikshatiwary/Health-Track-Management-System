const express = require('express');
const router = express.Router();
const {
  addGlucoseReading,
  getGlucoseReadings,
  updateGlucoseReading,
  deleteGlucoseReading,
  addInsulinDose,
  getInsulinDoses,
  updateInsulinDose,
  deleteInsulinDose,
  getSettings,
  updateSettings,
  getSummary,
} = require('../controllers/diabetesController');
const { protect } = require('../middleware/auth');
const resolveProfile = require('../middleware/resolveProfile');

router.get('/summary', protect, resolveProfile(), getSummary);

router.get('/settings', protect, resolveProfile(), getSettings);
router.put('/settings', protect, resolveProfile(true), updateSettings);

router.post('/glucose', protect, resolveProfile(true), addGlucoseReading);
router.get('/glucose', protect, resolveProfile(), getGlucoseReadings);
router.put(
  '/glucose/:id',
  protect,
  resolveProfile(true),
  updateGlucoseReading
);
router.delete(
  '/glucose/:id',
  protect,
  resolveProfile(true),
  deleteGlucoseReading
);

router.post('/insulin', protect, resolveProfile(true), addInsulinDose);
router.get('/insulin', protect, resolveProfile(), getInsulinDoses);
router.put('/insulin/:id', protect, resolveProfile(true), updateInsulinDose);
router.delete('/insulin/:id', protect, resolveProfile(true), deleteInsulinDose);

module.exports = router;
