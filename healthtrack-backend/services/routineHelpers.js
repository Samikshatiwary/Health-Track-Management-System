/**
 * Math/templates for the personalized routine builder.
 *
 * All formulas are textbook — Mifflin-St Jeor for BMR, standard activity
 * multipliers, ADA/WHO macros guidance for the diabetic carb cap, etc.
 *
 * Each function is pure (input → output) so the generator is easy to test.
 */

const ACTIVITY_FACTORS = {
  sedentary: 1.2, // desk job, no exercise
  light: 1.375, // 1-3 days/week
  moderate: 1.55, // 3-5 days/week
  active: 1.725, // 6-7 days/week
  'very-active': 1.9, // intense daily / physical job
};

const STEPS_TARGET = {
  sedentary: 6000,
  light: 7500,
  moderate: 9000,
  active: 11000,
  'very-active': 12000,
};

// Mifflin-St Jeor
const calcBMR = ({ weightKg, heightCm, age, gender }) => {
  if (!weightKg || !heightCm || !age) return null;
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return Math.round(gender === 'female' ? base - 161 : base + 5);
};

const calcTDEE = (bmr, activityLevel) => {
  if (!bmr) return null;
  const factor = ACTIVITY_FACTORS[activityLevel] || ACTIVITY_FACTORS.moderate;
  return Math.round(bmr * factor);
};

// Goal-driven calorie adjustment (delta to TDEE)
const goalCalorieAdjustment = (goals) => {
  if (goals.includes('lose-weight')) return -500;
  if (goals.includes('gain-weight')) return +350;
  return 0;
};

// Macro splits — percent of total calories: { protein, carbs, fat }
// Each goal can override; diabetes shifts lower carb / higher fat.
const pickMacroSplit = (goals, conditions) => {
  if (conditions.includes('diabetes') || goals.includes('control-diabetes')) {
    return { protein: 0.25, carbs: 0.4, fat: 0.35 };
  }
  if (goals.includes('lose-weight')) {
    return { protein: 0.3, carbs: 0.4, fat: 0.3 };
  }
  if (goals.includes('gain-weight')) {
    return { protein: 0.25, carbs: 0.5, fat: 0.25 };
  }
  if (goals.includes('lower-cholesterol')) {
    return { protein: 0.2, carbs: 0.55, fat: 0.25 };
  }
  // sensible default
  return { protein: 0.2, carbs: 0.5, fat: 0.3 };
};

const macrosFromCalories = (calories, split) => ({
  protein: Math.round((calories * split.protein) / 4),
  carbs: Math.round((calories * split.carbs) / 4),
  fat: Math.round((calories * split.fat) / 9),
});

// 35 ml per kg + 500 ml bonus for active/very-active days
const calcWaterMl = (weightKg, activityLevel) => {
  if (!weightKg) return 2500;
  let ml = Math.round(weightKg * 35);
  if (['active', 'very-active'].includes(activityLevel)) ml += 500;
  return ml;
};

const calcSleepHours = (age, goals) => {
  if (!age) return 8;
  if (age < 14) return 10;
  if (age < 18) return 9;
  if (age >= 65) return 7.5;
  if (goals.includes('improve-sleep') || goals.includes('recover-illness')) return 8.5;
  return 8;
};

// --- Tips, restrictions ---

const buildTips = ({ goals, conditions, dietaryPreference }) => {
  const tips = [];
  if (conditions.includes('diabetes') || goals.includes('control-diabetes')) {
    tips.push(
      'Pair carbs with protein or fat to slow glucose spikes (e.g., apple + peanuts, roti + dal).'
    );
    tips.push('Walk 10-15 minutes after each main meal to blunt the post-meal spike.');
  }
  if (conditions.includes('hypertension') || goals.includes('lower-bp')) {
    tips.push(
      'Aim for less than 1500 mg sodium/day. Skip papad, pickles, packaged snacks, and limit added salt at the table.'
    );
    tips.push(
      'Adopt the DASH pattern — heavy on vegetables, fruits, whole grains, and low-fat dairy.'
    );
  }
  if (goals.includes('lower-cholesterol')) {
    tips.push(
      'Add 25-30 g soluble fiber daily (oats, beans, apples, citrus) — clinically shown to drop LDL.'
    );
    tips.push('Swap ghee/butter for olive oil or mustard oil in 2 meals a week.');
  }
  if (goals.includes('lose-weight')) {
    tips.push(
      'Eat protein at every meal — it preserves muscle in a calorie deficit and curbs hunger.'
    );
    tips.push(
      'Liquid calories (soda, sweetened chai, juice) are the easiest place to cut without feeling deprived.'
    );
  }
  if (goals.includes('gain-weight')) {
    tips.push(
      'Add calorie-dense whole foods (nuts, nut butters, full-fat dairy, oats) — small servings hit big.'
    );
    tips.push('Resistance train 3-4× per week; lean mass requires the stimulus.');
  }
  if (goals.includes('improve-sleep')) {
    tips.push('No caffeine after 2 PM. The half-life is ~5 hours.');
    tips.push(
      'Dim screens 60 min before bed and keep the room cool — sleep quality, not just duration, matters.'
    );
  }
  if (dietaryPreference === 'veg' || dietaryPreference === 'vegan') {
    tips.push(
      'Hit your protein target by combining dal + roti, paneer (veg), tofu, and chickpeas / rajma daily.'
    );
  }
  if (dietaryPreference === 'vegan') {
    tips.push(
      'Supplement B12 — it is essentially unavailable from plant foods.'
    );
  }
  return tips;
};

const buildRestrictions = ({ goals, conditions, activeMeds = [] }) => {
  const r = [];
  if (conditions.includes('diabetes') || goals.includes('control-diabetes')) {
    r.push('Sugary drinks (cola, packaged juice, sweet lassi).');
    r.push('White bread, polished white rice in large servings, and sweets (mithai, gulab jamun).');
  }
  if (conditions.includes('hypertension') || goals.includes('lower-bp')) {
    r.push('High-sodium foods: papad, pickles, instant noodles, namkeen, packaged soups.');
    r.push('Limit alcohol to ≤1 drink/day (women) or ≤2/day (men).');
  }
  if (goals.includes('lower-cholesterol')) {
    r.push('Deep-fried snacks (samosa, pakora) and palm-oil-based vanaspati / dalda.');
    r.push('Limit red meat to ≤1× per week.');
  }
  if (activeMeds.some((m) => /warfarin/i.test(m.name))) {
    r.push(
      'On warfarin: keep leafy-green intake consistent rather than spiking; avoid NSAIDs (ibuprofen, diclofenac) without doctor approval.'
    );
  }
  if (activeMeds.some((m) => /metformin/i.test(m.name))) {
    r.push('On metformin: limit heavy alcohol (raises lactic-acidosis risk).');
  }
  return r;
};

// --- Schedule template ---

// Build a 7-day workout pattern based on activity level + goals.
const buildWeeklyWorkouts = ({ activityLevel, goals }) => {
  const wantsLean =
    goals.includes('gain-weight') || goals.includes('general-fitness');
  const isLow = activityLevel === 'sedentary' || activityLevel === 'light';

  // Mon..Sun, then we re-map to 0..6 (Sun = 0) on the calling side
  if (isLow) {
    return [
      'Brisk walk 25 min',
      'Stretching + mobility 20 min',
      'Brisk walk 30 min',
      'Rest / yoga 20 min',
      'Brisk walk 30 min',
      'Light strength (bodyweight) 25 min',
      'Rest',
    ];
  }
  if (wantsLean) {
    return [
      'Strength: upper body 45 min',
      'Cardio 30 min + core 10 min',
      'Strength: lower body 45 min',
      'Active rest: walk 30 min',
      'Strength: full body 45 min',
      'Cardio 40 min',
      'Rest / mobility',
    ];
  }
  return [
    'Cardio 35 min',
    'Strength 40 min',
    'Cardio 35 min',
    'Active rest / yoga 30 min',
    'Strength 40 min',
    'Long walk / hike 60 min',
    'Rest',
  ];
};

// Build a daily blocks array — meal slots, water, sleep, workout, plus
// condition-specific items (glucose checks, foot care).
const buildDayBlocks = ({
  dayWorkoutLabel,
  isDiabetic,
  isHypertensive,
  hasActiveMeds,
  mealCalories,
  carbs,
}) => {
  const blocks = [];

  blocks.push({
    kind: 'meal',
    label: 'Breakfast',
    timeOfDay: '07:30',
    target: `~${Math.round(mealCalories.breakfast)} kcal · ${Math.round(
      carbs * 0.3
    )} g carbs`,
  });

  if (isDiabetic) {
    blocks.push({
      kind: 'glucose-check',
      label: 'Pre-breakfast glucose',
      timeOfDay: '07:15',
      target: '70-130 mg/dL',
    });
  }

  if (hasActiveMeds) {
    blocks.push({
      kind: 'medication',
      label: 'Morning medication',
      timeOfDay: '08:00',
      target: 'Take with breakfast',
    });
  }

  blocks.push({
    kind: 'meal',
    label: 'Mid-morning snack',
    timeOfDay: '10:30',
    target: `~${Math.round(mealCalories.snack)} kcal · light protein`,
  });

  blocks.push({
    kind: 'meal',
    label: 'Lunch',
    timeOfDay: '13:00',
    target: `~${Math.round(mealCalories.lunch)} kcal · ${Math.round(
      carbs * 0.35
    )} g carbs`,
  });

  blocks.push({
    kind: 'workout',
    label: dayWorkoutLabel,
    timeOfDay: '17:30',
    target: dayWorkoutLabel,
  });

  blocks.push({
    kind: 'meal',
    label: 'Evening snack',
    timeOfDay: '17:00',
    target: `~${Math.round(mealCalories.snack)} kcal · protein + veggies`,
  });

  blocks.push({
    kind: 'meal',
    label: 'Dinner',
    timeOfDay: '20:00',
    target: `~${Math.round(mealCalories.dinner)} kcal · ${Math.round(
      carbs * 0.25
    )} g carbs`,
  });

  if (isDiabetic) {
    blocks.push({
      kind: 'glucose-check',
      label: 'Bedtime glucose',
      timeOfDay: '22:00',
      target: '90-140 mg/dL',
    });
    blocks.push({
      kind: 'foot-check',
      label: 'Foot inspection',
      timeOfDay: '22:15',
      target: 'Daily quick look — log if any concerns',
    });
  }

  blocks.push({
    kind: 'water',
    label: 'Water target',
    timeOfDay: 'all-day',
    target: 'Track sips through the day',
  });

  blocks.push({
    kind: 'sleep',
    label: 'Bedtime',
    timeOfDay: '22:30',
    target: 'Wind down by 22:00',
  });

  return blocks;
};

module.exports = {
  ACTIVITY_FACTORS,
  STEPS_TARGET,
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
};
