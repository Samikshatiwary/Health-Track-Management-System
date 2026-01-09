const express = require('express');
const router = express.Router();
const {
  createHealthRecord,
  getHealthRecords,
  getHealthRecord,
  updateHealthRecord,
  deleteHealthRecord,
  deleteFile,
  getHealthRecordsByType,
} = require('../controllers/healthRecordController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');


router.post('/', protect, upload.array('files', 5), createHealthRecord);

router.get('/', protect, getHealthRecords);

router.get('/by-type/:type', protect, getHealthRecordsByType);

router.get('/:id', protect, getHealthRecord);

router.put('/:id', protect, upload.array('files', 5), updateHealthRecord);

router.delete('/:id', protect, deleteHealthRecord);

router.delete('/:id/files/:fileIndex', protect, deleteFile);

module.exports = router;