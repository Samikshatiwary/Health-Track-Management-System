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
const resolveProfile = require('../middleware/resolveProfile');
const upload = require('../middleware/upload');


router.post(
  '/',
  protect,
  resolveProfile(true),
  upload.array('files', 5),
  createHealthRecord
);

router.get('/', protect, resolveProfile(), getHealthRecords);

router.get('/by-type/:type', protect, resolveProfile(), getHealthRecordsByType);

router.get('/:id', protect, resolveProfile(), getHealthRecord);

router.put(
  '/:id',
  protect,
  resolveProfile(true),
  upload.array('files', 5),
  updateHealthRecord
);

router.delete('/:id', protect, resolveProfile(true), deleteHealthRecord);

router.delete('/:id/files/:fileIndex', protect, resolveProfile(true), deleteFile);

module.exports = router;