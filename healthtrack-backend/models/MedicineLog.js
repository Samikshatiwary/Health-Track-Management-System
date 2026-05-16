const mongoose = require('mongoose');

const medicineLogSchema = new mongoose.Schema(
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
    medicine: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Medicine',
      required: true,
    },
    scheduledTime: {
      type: String,
    },
    takenAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

medicineLogSchema.index({ profile: 1, takenAt: -1 });
medicineLogSchema.index({ medicine: 1, takenAt: -1 });

module.exports = mongoose.model('MedicineLog', medicineLogSchema);
