const mongoose = require('mongoose');

// One check-in document per profile per calendar day. Each tracked item is a
// keyed entry — flexible because plans can have different sets of items.

const itemSchema = new mongoose.Schema(
  {
    key: String, // 'water' / 'steps' / 'workout' / 'sleep' / 'meal-breakfast' / ...
    label: String, // human label
    target: String, // human-readable target
    targetValue: Number, // numeric target (for progress bar)
    actualValue: Number, // user-entered actual (for partial credit)
    completed: { type: Boolean, default: false },
    notes: String,
  },
  { _id: false }
);

const routineCheckinSchema = new mongoose.Schema(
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
    plan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'RoutinePlan',
    },
    date: { type: Date, required: true }, // normalized to start of day
    items: { type: [itemSchema], default: [] },
    completedRatio: { type: Number, default: 0 }, // 0-1
  },
  { timestamps: true }
);

routineCheckinSchema.index({ profile: 1, date: -1 }, { unique: false });
routineCheckinSchema.index({ profile: 1, plan: 1, date: -1 });

routineCheckinSchema.pre('save', function (next) {
  if (this.items.length) {
    const done = this.items.filter((i) => i.completed).length;
    this.completedRatio = done / this.items.length;
  }
  next();
});

module.exports = mongoose.model('RoutineCheckin', routineCheckinSchema);
