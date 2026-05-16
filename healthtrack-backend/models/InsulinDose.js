const mongoose = require('mongoose');

const insulinDoseSchema = new mongoose.Schema(
  {
    profile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Profile',
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: ['basal', 'bolus', 'correction', 'mixed'],
      default: 'bolus',
    },
    units: {
      type: Number,
      required: true,
      min: 0,
    },
    insulinName: String,
    mealContext: {
      type: String,
      enum: [
        'breakfast',
        'lunch',
        'dinner',
        'snack',
        'bedtime',
        'correction',
        'other',
      ],
    },
    takenAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
    notes: String,
  },
  { timestamps: true }
);

insulinDoseSchema.index({ profile: 1, takenAt: -1 });

module.exports = mongoose.model('InsulinDose', insulinDoseSchema);
