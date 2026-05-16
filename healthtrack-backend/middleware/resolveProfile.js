const Profile = require('../models/Profile');

/**
 * Resolve and authorize the active profile for a request.
 * Reads profile id from `?profile=<id>`, body.profile, or falls back to the
 * caller's primary profile. Verifies the caller is the owner or has been
 * shared in via profile.sharedWith.
 *
 * Pass requireWrite=true on routes that mutate data — view-only caregivers
 * will be 403'd.
 *
 * On success: sets req.profile (the document) and req.profileRole
 * ('owner' | 'caregiver' | 'view-only').
 */
const resolveProfile = (requireWrite = false) => async (req, res, next) => {
  try {
    const profileId =
      req.query.profile || req.body.profile || req.headers['x-profile-id'];

    let profile;
    if (profileId) {
      profile = await Profile.findById(profileId);
    } else {
      profile = await Profile.findOne({
        account: req.user._id,
        isPrimary: true,
      });
    }

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found',
      });
    }

    const access = profile.canAccess(req.user._id, requireWrite);
    if (!access.allowed) {
      return res.status(403).json({
        success: false,
        message: access.role
          ? 'Your access to this profile is read-only'
          : 'You do not have access to this profile',
      });
    }

    req.profile = profile;
    req.profileRole = access.role;
    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = resolveProfile;
