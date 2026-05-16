const express = require('express');
const router = express.Router();
const {
  addMedicine,
  getMedicines,
  getMedicine,
  updateMedicine,
  deleteMedicine,
  getTodayMedicines,
  markMedicineTaken,
  getMedicineHistory,
  previewInteractions,
  getActiveInteractions,
} = require('../controllers/medicineController');
const { protect } = require('../middleware/auth');
const resolveProfile = require('../middleware/resolveProfile');


/**
 * @openapi
 * /api/medicines:
 *   post:
 *     tags: [Medicines]
 *     summary: Add a new medicine to the active profile (write — view-only caregivers forbidden)
 *     parameters:
 *       - $ref: '#/components/parameters/ProfileHeader'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, dosage, frequency, startDate]
 *             properties:
 *               name: { type: string }
 *               dosage: { type: string }
 *               frequency: { type: string, enum: [once-daily, twice-daily, thrice-daily, four-times-daily, as-needed, custom] }
 *               timings: { type: array, items: { type: string } }
 *               startDate: { type: string, format: date }
 *               endDate: { type: string, format: date }
 *               instructions: { type: string }
 *               prescribedBy: { type: string }
 *     responses:
 *       201: { description: Medicine created }
 *       403: { description: View-only caregiver }
 *   get:
 *     tags: [Medicines]
 *     summary: List medicines for the active profile
 *     parameters:
 *       - $ref: '#/components/parameters/ProfileHeader'
 *     responses:
 *       200: { description: Array of medicines }
 */
router.post('/', protect, resolveProfile(true), addMedicine);

router.get('/', protect, resolveProfile(), getMedicines);

/**
 * @openapi
 * /api/medicines/today:
 *   get:
 *     tags: [Medicines]
 *     summary: Today's medicine schedule with intake status per scheduled time
 *     parameters:
 *       - $ref: '#/components/parameters/ProfileHeader'
 *     responses:
 *       200: { description: Today's schedule with taken/missed/upcoming markers }
 */
router.get('/today', protect, resolveProfile(), getTodayMedicines);

/**
 * @openapi
 * /api/medicines/interactions:
 *   get:
 *     tags: [Medicines]
 *     summary: Drug interaction warnings across all active medicines on this profile
 *     parameters:
 *       - $ref: '#/components/parameters/ProfileHeader'
 *     responses:
 *       200: { description: Array of pairwise interaction warnings with severity }
 */
router.get('/interactions', protect, resolveProfile(), getActiveInteractions);

/**
 * @openapi
 * /api/medicines/interactions/preview:
 *   post:
 *     tags: [Medicines]
 *     summary: Pre-flight an unsaved medicine against the active profile's current meds
 *     parameters:
 *       - $ref: '#/components/parameters/ProfileHeader'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name: { type: string, example: "Ibuprofen 400mg" }
 *     responses:
 *       200: { description: Warnings array — empty if no interactions detected }
 */
router.post(
  '/interactions/preview',
  protect,
  resolveProfile(),
  previewInteractions
);

router.get('/:id', protect, resolveProfile(), getMedicine);

router.put('/:id', protect, resolveProfile(true), updateMedicine);

router.delete('/:id', protect, resolveProfile(true), deleteMedicine);

router.post('/:id/taken', protect, resolveProfile(true), markMedicineTaken);

router.get('/:id/history', protect, resolveProfile(), getMedicineHistory);

module.exports = router;