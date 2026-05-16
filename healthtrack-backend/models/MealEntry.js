const mongoose = require('mongoose');

const foodItemSchema = new mongoose.Schema(
  {
    foodKey: String,
    foodLabel: { type: String, required: true },
    servingGrams: { type: Number, required: true },
    carbsGrams: { type: Number, required: true },
    kcal: Number,
    protein: Number,
    fat: Number,
  },
  { _id: false }
);

const mealEntrySchema = new mongoose.Schema(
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
    takenAt: { type: Date, default: Date.now, required: true },
    mealType: {
      type: String,
      enum: ['breakfast', 'lunch', 'dinner', 'snack'],
      default: 'snack',
    },
    items: { type: [foodItemSchema], default: [] },
    totalCarbs: { type: Number, default: 0 },
    totalKcal: { type: Number, default: 0 },
    notes: String,
  },
  { timestamps: true }
);

mealEntrySchema.pre('save', function (next) {
  this.totalCarbs = this.items.reduce((s, i) => s + (i.carbsGrams || 0), 0);
  this.totalKcal = this.items.reduce((s, i) => s + (i.kcal || 0), 0);
  next();
});

mealEntrySchema.index({ profile: 1, takenAt: -1 });

module.exports = mongoose.model('MealEntry', mealEntrySchema);
