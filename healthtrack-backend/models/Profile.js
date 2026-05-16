const mongoose = require('mongoose');

const sharedWithSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    role: {
      type: String,
      enum: ['caregiver', 'view-only'],
      default: 'caregiver',
    },
    addedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const profileSchema = new mongoose.Schema(
  {
    account: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Profile name is required'],
      trim: true,
    },
    relationship: {
      type: String,
      enum: ['self', 'child', 'parent', 'spouse', 'sibling', 'other'],
      default: 'self',
    },
    isPrimary: {
      type: Boolean,
      default: false,
    },
    dateOfBirth: Date,
    gender: {
      type: String,
      enum: ['male', 'female', 'other'],
    },
    bloodGroup: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'],
    },
    height: {
      value: Number,
      unit: { type: String, default: 'cm' },
    },
    profileImage: String,
    emergencyContact: {
      name: String,
      phone: String,
      relationship: String,
    },
    // Drives the Precautions engine. 'pregnant' / 'breastfeeding' unlock a
    // separate list of contraindicated meds and foods.
    lifeStage: {
      type: String,
      enum: ['normal', 'pregnant', 'breastfeeding'],
      default: 'normal',
    },
    pregnancyDueDate: Date,
    sharedWith: [sharedWithSchema],
    diabetesSettings: {
      enabled: { type: Boolean, default: false },
      glucoseUnit: {
        type: String,
        enum: ['mg/dL', 'mmol/L'],
        default: 'mg/dL',
      },
      // Target range — defaults are ADA-aligned (80–180 mg/dL) for non-pregnant adults
      targetLow: { type: Number, default: 80 },
      targetHigh: { type: Number, default: 180 },
      hypoThreshold: { type: Number, default: 70 },
      // Whether the user is on insulin (gates the insulin UI)
      insulinEnabled: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

profileSchema.index({ account: 1 });
profileSchema.index({ 'sharedWith.user': 1 });

profileSchema.methods.canAccess = function (userId, requireWrite = false) {
  if (this.account.toString() === userId.toString()) {
    return { allowed: true, role: 'owner' };
  }
  const share = this.sharedWith.find(
    (entry) => entry.user.toString() === userId.toString()
  );
  if (!share) return { allowed: false };
  if (requireWrite && share.role !== 'caregiver') {
    return { allowed: false, role: share.role };
  }
  return { allowed: true, role: share.role };
};

module.exports = mongoose.model('Profile', profileSchema);
