const User = require('../../models/User');
const Profile = require('../../models/Profile');
const generateToken = require('../../utils/generateToken');

/**
 * Create a user + their primary self-profile, return { user, profile, token }.
 * Useful for tests that need to skip past the /register flow.
 */
const createUserAndToken = async (overrides = {}) => {
  const user = await User.create({
    name: overrides.name || 'Test User',
    email: overrides.email || `user${Date.now()}${Math.random()}@example.com`,
    password: overrides.password || 'password123',
    dateOfBirth: overrides.dateOfBirth,
    gender: overrides.gender,
  });

  const profile = await Profile.create({
    account: user._id,
    name: user.name,
    relationship: 'self',
    isPrimary: true,
    dateOfBirth: overrides.dateOfBirth,
    gender: overrides.gender,
    diabetesSettings: overrides.diabetesSettings,
    lifeStage: overrides.lifeStage,
  });

  return {
    user,
    profile,
    token: generateToken(user._id),
  };
};

module.exports = { createUserAndToken };
