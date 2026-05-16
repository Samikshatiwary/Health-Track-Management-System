/**
 * Routine generator — pure function: (profile + inputs + context) → plan.
 *
 * Composes the math helpers and templates from routineHelpers.js into a
 * complete RoutinePlan-shaped object. The caller (controller) is responsible
 * for persisting it.
 *
 * Future Claude swap: replace `generateRoutine` with an LLM call that
 * returns the same shape. The controller, model, and frontend are unchanged.
 */

const {
  calcBMR,
  calcTDEE,
  goalCalorieAdjustment,
  pickMacroSplit,
  macrosFromCalories,
  calcWaterMl,
  calcSleepHours,
  buildTips,
  buildRestrictions,
  buildWeeklyWorkouts,
  buildDayBlocks,
  STEPS_TARGET,
} = require('./routineHelpers');

const ageFromDob = (dob) => {
  if (!dob) return null;
  const d = new Date(dob);
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  if (
    now.getMonth() < d.getMonth() ||
    (now.getMonth() === d.getMonth() && now.getDate() < d.getDate())
  ) {
    age--;
  }
  return age;
};

const generateRoutine = ({
  profile,
  recentMetrics = [],
  activeMeds = [],
  inputs,
}) => {
  const { goals = [], activityLevel = 'moderate', dietaryPreference = 'veg', allergies = [] } =
    inputs || {};

  // ----- Resolve baseline data -----

  const age = ageFromDob(profile.dateOfBirth);
  const heightCm = profile.height?.value;
  const latestWeight =
    recentMetrics
      .filter((m) => m.weight?.value)
      .sort((a, b) => new Date(b.date) - new Date(a.date))[0]?.weight?.value || null;
  const weightKg = latestWeight;

  const bmi =
    weightKg && heightCm
      ? Math.round((weightKg / ((heightCm / 100) ** 2)) * 10) / 10
      : null;

  // Auto-detect conditions
  const conditions = [];
  if (profile.diabetesSettings?.enabled) conditions.push('diabetes');
  const recentBp = recentMetrics
    .filter((m) => m.bloodPressure?.systolic)
    .slice(0, 5);
  if (recentBp.length) {
    const avgSys =
      recentBp.reduce((s, m) => s + m.bloodPressure.systolic, 0) /
      recentBp.length;
    if (avgSys >= 135) conditions.push('hypertension');
  }
  if (bmi && bmi >= 30) conditions.push('obesity');

  // ----- Targets -----

  const bmr = calcBMR({ weightKg, heightCm, age, gender: profile.gender });
  const tdee = calcTDEE(bmr, activityLevel);
  const adjustment = goalCalorieAdjustment(goals);
  const calories = tdee ? Math.max(1200, tdee + adjustment) : 2000;

  const split = pickMacroSplit(goals, conditions);
  const { protein, carbs, fat } = macrosFromCalories(calories, split);

  const waterMl = calcWaterMl(weightKg, activityLevel);
  const sleepHours = calcSleepHours(age, goals);
  const steps = STEPS_TARGET[activityLevel] || 8000;

  const targets = {
    calories,
    protein,
    carbs,
    fat,
    waterMl,
    sleepHours,
    steps,
  };

  // ----- Weekly schedule -----

  const workoutPattern = buildWeeklyWorkouts({ activityLevel, goals });

  const mealCalories = {
    breakfast: calories * 0.25,
    snack: calories * 0.1,
    lunch: calories * 0.3,
    dinner: calories * 0.25,
  };

  const dayLabels = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  // workoutPattern is Mon..Sun; map to days 1..0
  const workoutByDow = {
    1: workoutPattern[0],
    2: workoutPattern[1],
    3: workoutPattern[2],
    4: workoutPattern[3],
    5: workoutPattern[4],
    6: workoutPattern[5],
    0: workoutPattern[6],
  };

  const schedule = dayLabels.map((label, dow) => ({
    dayOfWeek: dow,
    label: `${label} · ${workoutByDow[dow]}`,
    blocks: buildDayBlocks({
      dayWorkoutLabel: workoutByDow[dow],
      isDiabetic: conditions.includes('diabetes'),
      isHypertensive: conditions.includes('hypertension'),
      hasActiveMeds: activeMeds.length > 0,
      mealCalories,
      carbs,
    }),
  }));

  // ----- Tips and restrictions -----

  const tips = buildTips({ goals, conditions, dietaryPreference });
  const restrictions = buildRestrictions({
    goals,
    conditions,
    activeMeds,
  });

  return {
    goals,
    activityLevel,
    dietaryPreference,
    allergies,
    targets,
    schedule,
    tips,
    restrictions,
    generatedFrom: { bmi, conditions, bmr, tdee },
  };
};

module.exports = { generateRoutine };
