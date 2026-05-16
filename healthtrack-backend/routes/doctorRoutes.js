const express = require('express');
const router = express.Router();
const {
  listSpecialties,
  listDoctors,
  getDoctor,
  getDoctorSlots,
  getDoctorWeekSlots,
  bookDoctor,
} = require('../controllers/doctorController');
const { protect } = require('../middleware/auth');
const resolveProfile = require('../middleware/resolveProfile');

/**
 * @openapi
 * /api/doctors/specialties:
 *   get:
 *     tags: [Doctors]
 *     summary: List distinct specialties available in the directory
 *     responses: { 200: { description: Array of specialty strings } }
 */
router.get('/specialties', protect, listSpecialties);

/**
 * @openapi
 * /api/doctors:
 *   get:
 *     tags: [Doctors]
 *     summary: Search the doctor directory
 *     parameters:
 *       - in: query
 *         name: specialty
 *         schema: { type: string }
 *       - in: query
 *         name: city
 *         schema: { type: string }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: virtual
 *         schema: { type: boolean }
 *     responses: { 200: { description: Array of doctors } }
 */
router.get('/', protect, listDoctors);

router.get('/:id', protect, getDoctor);

/**
 * @openapi
 * /api/doctors/{id}/slots:
 *   get:
 *     tags: [Doctors]
 *     summary: Available slots for a doctor on a given date (rule-generated from availability minus booked appointments)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *       - in: query
 *         name: date
 *         required: true
 *         schema: { type: string, format: date }
 *     responses: { 200: { description: Array of ISO timestamps + duration } }
 */
router.get('/:id/slots', protect, getDoctorSlots);

router.get('/:id/week', protect, getDoctorWeekSlots);

/**
 * @openapi
 * /api/doctors/{id}/book:
 *   post:
 *     tags: [Doctors]
 *     summary: Book a doctor for the active profile — re-verifies slot availability before insert
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *       - $ref: '#/components/parameters/ProfileHeader'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [slot, type, reason]
 *             properties:
 *               slot: { type: string, format: date-time }
 *               type: { type: string, enum: [virtual, in-person] }
 *               reason: { type: string }
 *     responses:
 *       201: { description: Appointment created }
 *       409: { description: Slot was just taken — pick another }
 */
router.post('/:id/book', protect, resolveProfile(true), bookDoctor);

module.exports = router;
