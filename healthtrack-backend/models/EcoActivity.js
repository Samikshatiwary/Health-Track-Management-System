const mongoose = require('mongoose');

const ecoActivitySchema = new mongoose.Schema(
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
    date: { type: Date, default: Date.now, required: true },
    category: {
      type: String,
      enum: ['transport', 'food', 'energy', 'shopping', 'waste'],
      required: true,
    },
    activityKey: { type: String, required: true }, // links to catalog entry
    label: String, // human label (cached from catalog)
    quantity: { type: Number, required: true },
    unit: String, // 'km', 'kWh', 'meal', 'kg' etc.
    co2eKg: { type: Number, required: true },
    notes: String,
  },
  { timestamps: true }
);

ecoActivitySchema.index({ profile: 1, date: -1 });

module.exports = mongoose.model('EcoActivity', ecoActivitySchema);
