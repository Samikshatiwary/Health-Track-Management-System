const mongoose = require('mongoose');

// One foot inspection. Diabetics are advised to inspect their feet daily —
// poor circulation + neuropathy means small wounds can escalate fast.
// We store each of 7 standard checks as ok|concern with optional notes.

const itemSchema = new mongoose.Schema(
  {
    status: { type: String, enum: ['ok', 'concern'], default: 'ok' },
    notes: String,
  },
  { _id: false }
);

const footCheckSchema = new mongoose.Schema(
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
    checkedAt: { type: Date, default: Date.now, required: true },
    items: {
      cuts: { type: itemSchema, default: () => ({}) },
      blisters: { type: itemSchema, default: () => ({}) },
      swelling: { type: itemSchema, default: () => ({}) },
      colorChange: { type: itemSchema, default: () => ({}) },
      numbness: { type: itemSchema, default: () => ({}) },
      drySkin: { type: itemSchema, default: () => ({}) },
      ulcers: { type: itemSchema, default: () => ({}) },
    },
    overallNotes: String,
    concernCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Pre-save hook to derive concernCount from items
footCheckSchema.pre('save', function (next) {
  const items = this.items || {};
  this.concernCount = Object.values(items.toObject?.() || items).filter(
    (i) => i?.status === 'concern'
  ).length;
  next();
});

footCheckSchema.index({ profile: 1, checkedAt: -1 });

module.exports = mongoose.model('FootCheck', footCheckSchema);
