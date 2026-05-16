const mongoose = require('mongoose');

const labResultSchema = new mongoose.Schema(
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
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    biomarker: {
      type: String,
      required: true,
      // canonical key from data/biomarkers.json (e.g. "hemoglobin", "ldl")
    },
    label: String,
    category: String,
    value: {
      type: Number,
      required: true,
    },
    unit: String,
    referenceRange: {
      low: Number,
      high: Number,
    },
    flag: {
      type: String,
      enum: ['normal', 'low', 'high', 'critical-low', 'critical-high', 'unknown'],
      default: 'unknown',
    },
    source: {
      type: String,
      enum: ['manual', 'ocr'],
      default: 'manual',
    },
    sourceRecord: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'HealthRecord',
    },
    notes: String,
  },
  { timestamps: true }
);

labResultSchema.index({ profile: 1, biomarker: 1, date: -1 });
labResultSchema.index({ profile: 1, date: -1 });

module.exports = mongoose.model('LabResult', labResultSchema);
