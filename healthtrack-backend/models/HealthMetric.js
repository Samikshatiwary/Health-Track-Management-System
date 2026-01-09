const mongoose = require('mongoose');

const healthMetricSchema = new mongoose.Schema(
  {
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
    weight: {
      value: Number, // in kg
      unit: { type: String, default: 'kg' },
    },
    bloodPressure: {
      systolic: Number,
      diastolic: Number,
      unit: { type: String, default: 'mmHg' },
    },
    bloodSugar: {
      value: Number, // in mg/dL
      type: {
        type: String,
        enum: ['fasting', 'random', 'post-meal'],
      },
      unit: { type: String, default: 'mg/dL' },
    },
    heartRate: {
      value: Number, // bpm
      unit: { type: String, default: 'bpm' },
    },
    temperature: {
      value: Number, // in Celsius
      unit: { type: String, default: '°C' },
    },
    oxygenLevel: {
      value: Number, // SpO2 percentage
      unit: { type: String, default: '%' },
    },
    notes: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
healthMetricSchema.index({ user: 1, date: -1 });

module.exports = mongoose.model('HealthMetric', healthMetricSchema);