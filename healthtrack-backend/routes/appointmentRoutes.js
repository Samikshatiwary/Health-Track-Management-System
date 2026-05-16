const express = require('express');
const router = express.Router();
const {
  createAppointment,
  getAppointments,
  getAppointment,
  updateAppointment,
  cancelAppointment,
  deleteAppointment,
  getUpcomingAppointments,
  getTeleconsultInfo,
} = require('../controllers/appointmentController');
const { protect } = require('../middleware/auth');
const resolveProfile = require('../middleware/resolveProfile');


router.post('/', protect, resolveProfile(true), createAppointment);

router.get('/', protect, resolveProfile(), getAppointments);

router.get('/upcoming', protect, resolveProfile(), getUpcomingAppointments);

router.get('/:id/teleconsult', protect, resolveProfile(), getTeleconsultInfo);

router.get('/:id', protect, resolveProfile(), getAppointment);

router.put('/:id', protect, resolveProfile(true), updateAppointment);

router.put('/:id/cancel', protect, resolveProfile(true), cancelAppointment);

router.delete('/:id', protect, resolveProfile(true), deleteAppointment);

module.exports = router;