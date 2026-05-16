const express = require('express');
const router = express.Router();
const {
  listProfiles,
  getProfile,
  createProfile,
  updateProfile,
  deleteProfile,
  inviteCaregiver,
  listInvitesForProfile,
  listMyPendingInvites,
  acceptInvite,
  revokeInvite,
  removeCaregiver,
} = require('../controllers/profileController');
const { protect } = require('../middleware/auth');

router.get('/', protect, listProfiles);
router.post('/', protect, createProfile);

router.get('/invites/pending', protect, listMyPendingInvites);
router.post('/invites/:token/accept', protect, acceptInvite);
router.delete('/invites/:inviteId', protect, revokeInvite);

router.get('/:id', protect, getProfile);
router.put('/:id', protect, updateProfile);
router.delete('/:id', protect, deleteProfile);

router.get('/:id/invites', protect, listInvitesForProfile);
router.post('/:id/invites', protect, inviteCaregiver);
router.delete('/:id/caregivers/:userId', protect, removeCaregiver);

module.exports = router;
