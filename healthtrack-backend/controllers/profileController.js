const Profile = require('../models/Profile');
const ProfileInvite = require('../models/ProfileInvite');
const User = require('../models/User');
const sendEmail = require('../services/emailService');

const populateShared = (query) =>
  query.populate('sharedWith.user', 'name email');

exports.listProfiles = async (req, res) => {
  try {
    const owned = await populateShared(
      Profile.find({ account: req.user._id })
    ).sort({ isPrimary: -1, createdAt: 1 });

    const sharedIn = await populateShared(
      Profile.find({ 'sharedWith.user': req.user._id })
    ).populate('account', 'name email');

    res.json({
      success: true,
      data: { owned, sharedIn },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const profile = await populateShared(Profile.findById(req.params.id));
    if (!profile) {
      return res
        .status(404)
        .json({ success: false, message: 'Profile not found' });
    }
    const access = profile.canAccess(req.user._id);
    if (!access.allowed) {
      return res
        .status(403)
        .json({ success: false, message: 'No access to this profile' });
    }
    res.json({ success: true, role: access.role, data: profile });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createProfile = async (req, res) => {
  try {
    const profile = await Profile.create({
      ...req.body,
      account: req.user._id,
      isPrimary: false,
    });
    res.status(201).json({ success: true, data: profile });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const profile = await Profile.findById(req.params.id);
    if (!profile) {
      return res
        .status(404)
        .json({ success: false, message: 'Profile not found' });
    }
    if (profile.account.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ success: false, message: 'Only the owner can edit a profile' });
    }

    const { sharedWith, account, isPrimary, ...editable } = req.body;
    Object.assign(profile, editable);
    await profile.save();

    res.json({ success: true, data: profile });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteProfile = async (req, res) => {
  try {
    const profile = await Profile.findById(req.params.id);
    if (!profile) {
      return res
        .status(404)
        .json({ success: false, message: 'Profile not found' });
    }
    if (profile.account.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ success: false, message: 'Only the owner can delete' });
    }
    if (profile.isPrimary) {
      return res
        .status(400)
        .json({ success: false, message: 'Primary profile cannot be deleted' });
    }
    await profile.deleteOne();
    await ProfileInvite.deleteMany({ profile: profile._id });
    res.json({ success: true, message: 'Profile deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.inviteCaregiver = async (req, res) => {
  try {
    const { email, role = 'caregiver' } = req.body;
    if (!email) {
      return res
        .status(400)
        .json({ success: false, message: 'Email is required' });
    }

    const profile = await Profile.findById(req.params.id);
    if (!profile) {
      return res
        .status(404)
        .json({ success: false, message: 'Profile not found' });
    }
    if (profile.account.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ success: false, message: 'Only the owner can invite' });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (
      existingUser &&
      existingUser._id.toString() === req.user._id.toString()
    ) {
      return res
        .status(400)
        .json({ success: false, message: 'You already own this profile' });
    }
    if (
      existingUser &&
      profile.sharedWith.some(
        (s) => s.user.toString() === existingUser._id.toString()
      )
    ) {
      return res
        .status(400)
        .json({ success: false, message: 'Already shared with this user' });
    }

    const invite = await ProfileInvite.create({
      profile: profile._id,
      invitedBy: req.user._id,
      invitedEmail: normalizedEmail,
      role,
    });

    const acceptUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/invites/${invite.token}`;
    try {
      await sendEmail({
        email: normalizedEmail,
        subject: `You've been invited to manage ${profile.name}'s health on HealthTrack`,
        html: `
          <h2>HealthTrack Caregiver Invite</h2>
          <p>${req.user.name} has invited you to be a <strong>${role}</strong> for <strong>${profile.name}</strong>.</p>
          <p>Click the link below to accept (expires in 7 days):</p>
          <p><a href="${acceptUrl}">${acceptUrl}</a></p>
        `,
      });
    } catch (emailError) {
      console.error('Invite email failed:', emailError);
    }

    res.status(201).json({ success: true, data: invite });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.listInvitesForProfile = async (req, res) => {
  try {
    const profile = await Profile.findById(req.params.id);
    if (!profile) {
      return res
        .status(404)
        .json({ success: false, message: 'Profile not found' });
    }
    if (profile.account.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ success: false, message: 'Only the owner can view invites' });
    }
    const invites = await ProfileInvite.find({
      profile: profile._id,
      status: 'pending',
    }).sort({ createdAt: -1 });
    res.json({ success: true, count: invites.length, data: invites });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.listMyPendingInvites = async (req, res) => {
  try {
    const invites = await ProfileInvite.find({
      invitedEmail: req.user.email.toLowerCase(),
      status: 'pending',
      expiresAt: { $gt: new Date() },
    })
      .populate('profile', 'name relationship')
      .populate('invitedBy', 'name email')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: invites.length, data: invites });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.acceptInvite = async (req, res) => {
  try {
    const invite = await ProfileInvite.findOne({ token: req.params.token });
    if (!invite) {
      return res
        .status(404)
        .json({ success: false, message: 'Invite not found' });
    }
    if (invite.status !== 'pending') {
      return res
        .status(400)
        .json({ success: false, message: `Invite is ${invite.status}` });
    }
    if (invite.expiresAt < new Date()) {
      invite.status = 'expired';
      await invite.save();
      return res
        .status(400)
        .json({ success: false, message: 'Invite has expired' });
    }
    if (invite.invitedEmail !== req.user.email.toLowerCase()) {
      return res.status(403).json({
        success: false,
        message: 'This invite was issued to a different email address',
      });
    }

    const profile = await Profile.findById(invite.profile);
    if (!profile) {
      return res
        .status(404)
        .json({ success: false, message: 'Profile no longer exists' });
    }

    const alreadyShared = profile.sharedWith.some(
      (s) => s.user.toString() === req.user._id.toString()
    );
    if (!alreadyShared) {
      profile.sharedWith.push({ user: req.user._id, role: invite.role });
      await profile.save();
    }

    invite.status = 'accepted';
    invite.acceptedAt = new Date();
    invite.acceptedBy = req.user._id;
    await invite.save();

    res.json({ success: true, data: { profile, role: invite.role } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.revokeInvite = async (req, res) => {
  try {
    const invite = await ProfileInvite.findById(req.params.inviteId);
    if (!invite) {
      return res
        .status(404)
        .json({ success: false, message: 'Invite not found' });
    }
    if (invite.invitedBy.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ success: false, message: 'Only the inviter can revoke' });
    }
    invite.status = 'revoked';
    await invite.save();
    res.json({ success: true, message: 'Invite revoked' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.removeCaregiver = async (req, res) => {
  try {
    const profile = await Profile.findById(req.params.id);
    if (!profile) {
      return res
        .status(404)
        .json({ success: false, message: 'Profile not found' });
    }
    if (profile.account.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ success: false, message: 'Only the owner can remove caregivers' });
    }
    profile.sharedWith = profile.sharedWith.filter(
      (s) => s.user.toString() !== req.params.userId
    );
    await profile.save();
    res.json({ success: true, data: profile });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
