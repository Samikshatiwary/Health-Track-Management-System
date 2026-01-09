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
} = require('../controllers/appointmentController');
const { protect } = require('../middleware/auth');


router.post('/', protect, createAppointment);


router.get('/', protect, getAppointments);


router.get('/upcoming', protect, getUpcomingAppointments);


router.get('/:id', protect, getAppointment);


router.put('/:id', protect, updateAppointment);


router.put('/:id/cancel', protect, cancelAppointment);


router.delete('/:id', protect, deleteAppointment);

module.exports = router;