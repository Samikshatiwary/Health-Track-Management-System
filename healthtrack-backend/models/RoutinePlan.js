const mongoose = require('mongoose');

const scheduleBlockSchema = new mongoose.Schema(
  {
    kind: {
      type: String,
      enum: [
        'meal',
        'workout',
        'water',
        'sleep',
        'medication',
        'glucose-check',
        'foot-check',
        'other',
      ],
      required: true,
    },
    label: String,
    timeOfDay: String, // 'morning' | 'midday' | 'evening' | 'night' | HH:MM
    target: String, // human-readable target ("45 g carbs", "30 min brisk walk")
    notes: String,
  },
  { _id: false }
);

const dayPlanSchema = new mongoose.Schema(
  {
    dayOfWeek: { type: Number, min: 0, max: 6 }, // 0 = Sunday
    label: String, // e.g., "Cardio day", "Rest day"
    blocks: { type: [scheduleBlockSchema], default: [] },
  },
  { _id: false }
);

const routinePlanSchema = new mongoose.Schema(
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
    status: {
      type: String,
      enum: ['active', 'archived'],
      default: 'active',
    },
    goals: [
      {
        type: String,
        enum: [
          'lose-weight',
          'maintain-weight',
          'gain-weight',
          'control-diabetes',
          'lower-bp',
          'lower-cholesterol',
          'improve-sleep',
          'general-fitness',
          'recover-illness',
        ],
      },
    ],
    activityLevel: {
      type: String,
      enum: ['sedentary', 'light', 'moderate', 'active', 'very-active'],
      default: 'moderate',
    },
    dietaryPreference: {
      type: String,
      enum: ['veg', 'non-veg', 'vegan', 'eggetarian'],
      default: 'veg',
    },
    allergies: [String],

    // Derived daily targets (numeric)
    targets: {
      calories: Number,
      protein: Number, // grams
      carbs: Number,
      fat: Number,
      waterMl: Number,
      sleepHours: Number,
      steps: Number,
    },

    schedule: { type: [dayPlanSchema], default: [] },
    tips: [String],
    restrictions: [String],

    generatedFrom: {
      bmi: Number,
      conditions: [String],
      bmr: Number,
      tdee: Number,
    },
  },
  { timestamps: true }
);

routinePlanSchema.index({ profile: 1, status: 1 });

module.exports = mongoose.model('RoutinePlan', routinePlanSchema);
