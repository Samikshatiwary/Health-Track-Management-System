/**
 * One-shot migration: backfill the new `profile` field on every existing record.
 *
 * For each User: create a primary 'self' Profile (copying personal fields),
 * then update HealthMetric, Medicine, Appointment, HealthRecord, MedicineLog
 * documents owned by that user — setting profile = newProfile._id.
 *
 * Usage: node scripts/migrateToProfiles.js
 * Safe to re-run: only processes users that don't already have a primary profile.
 */

require('dotenv').config();
const mongoose = require('mongoose');

const User = require('../models/User');
const Profile = require('../models/Profile');
const HealthMetric = require('../models/HealthMetric');
const Medicine = require('../models/Medicine');
const Appointment = require('../models/Appointment');
const HealthRecord = require('../models/HealthRecord');
const MedicineLog = require('../models/MedicineLog');

const RECORD_MODELS = [
  ['HealthMetric', HealthMetric],
  ['Medicine', Medicine],
  ['Appointment', Appointment],
  ['HealthRecord', HealthRecord],
  ['MedicineLog', MedicineLog],
];

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  const users = await User.find({});
  console.log(`Found ${users.length} users`);

  const summary = {
    profilesCreated: 0,
    usersSkipped: 0,
    recordsUpdated: {},
  };
  RECORD_MODELS.forEach(([name]) => (summary.recordsUpdated[name] = 0));

  for (const user of users) {
    const existingPrimary = await Profile.findOne({
      account: user._id,
      isPrimary: true,
    });

    let profile = existingPrimary;
    if (!profile) {
      profile = await Profile.create({
        account: user._id,
        name: user.name,
        relationship: 'self',
        isPrimary: true,
        dateOfBirth: user.dateOfBirth,
        gender: user.gender,
        bloodGroup: user.bloodGroup,
        height: user.height ? { value: user.height, unit: 'cm' } : undefined,
        profileImage: user.profileImage,
        emergencyContact: user.emergencyContact,
      });
      summary.profilesCreated++;
      console.log(`  + profile created for ${user.email}`);
    } else {
      summary.usersSkipped++;
    }

    for (const [name, Model] of RECORD_MODELS) {
      const result = await Model.updateMany(
        { user: user._id, profile: { $exists: false } },
        { $set: { profile: profile._id } }
      );
      summary.recordsUpdated[name] += result.modifiedCount;
    }
  }

  console.log('\nMigration complete:');
  console.log(`  Profiles created : ${summary.profilesCreated}`);
  console.log(`  Users skipped    : ${summary.usersSkipped}`);
  Object.entries(summary.recordsUpdated).forEach(([name, count]) => {
    console.log(`  ${name.padEnd(16)} : ${count} records stamped`);
  });

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
