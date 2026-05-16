const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema(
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
    name: {
      type: String,
      required: [true, 'Please provide medicine name'],
      trim: true,
    },
    dosage: {
      type: String,
      required: true,
    },
    frequency: {
      type: String,
      required: true,
      enum: [
        'once-daily',
        'twice-daily',
        'thrice-daily',
        'four-times-daily',
        'as-needed',
        'custom',
      ],
    },
    timings: [
      {
        type: String, // e.g., "08:00", "14:00", "20:00"
      },
    ],
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
    },
    instructions: {
      type: String,
    },
    prescribedBy: {
      type: String,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    reminderEnabled: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

medicineSchema.index({ profile: 1, isActive: 1 });

module.exports = mongoose.model('Medicine', medicineSchema);