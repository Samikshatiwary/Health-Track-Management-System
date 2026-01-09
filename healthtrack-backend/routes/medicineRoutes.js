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
} = require('../controllers/medicineController');
const { protect } = require('../middleware/auth');


router.post('/', protect, addMedicine);

router.get('/', protect, getMedicines);

router.get('/today', protect, getTodayMedicines);

router.get('/:id', protect, getMedicine);

router.put('/:id', protect, updateMedicine);

router.delete('/:id', protect, deleteMedicine);

router.post('/:id/taken', protect, markMedicineTaken);

module.exports = router;