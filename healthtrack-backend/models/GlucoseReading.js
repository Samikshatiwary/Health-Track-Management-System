const mongoose = require('mongoose');

const glucoseReadingSchema = new mongoose.Schema(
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
    value: {
      type: Number,
      required: true,
    },
    unit: {
      type: String,
      enum: ['mg/dL', 'mmol/L'],
      default: 'mg/dL',
    },
    mealContext: {
      type: String,
      enum: [
        'fasting',
        'before-breakfast',
        'after-breakfast',
        'before-lunch',
        'after-lunch',
        'before-dinner',
        'after-dinner',
        'bedtime',
        'random',
      ],
      default: 'random',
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

glucoseReadingSchema.index({ profile: 1, takenAt: -1 });

module.exports = mongoose.model('GlucoseReading', glucoseReadingSchema);
