/**
 * Precautions engine — surfaces food/lifestyle/monitoring/symptom rules
 * keyed off the user's active medicines, auto-detected conditions, and
 * life stage. Reads from data/precautionRules.json.
 *
 * The narrower drug-drug interactions live in interactionService — this
 * engine handles the wider "what to avoid, what to watch" advice.
 */

const rules = require('../data/precautionRules.json');
const { normalizeDrugName } = require('./interactionService');

const daysAgo = (date) =>
  Math.floor((Date.now() - new Date(date).getTime()) / (1000 * 60 * 60 * 24));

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

// ---------- Trigger detection ----------

const detectMedicineTriggers = (activeMeds = []) => {
  // Normalize each active medicine name to its canonical ingredient and
  // dedupe. The same ingredient (different brand names) shouldn't surface
  // duplicate precautions.
  const ingredients = new Set();
  for (const med of activeMeds) {
    const ingredient = normalizeDrugName(med.name);
    if (ingredient) ingredients.add(ingredient);
  }
  return Array.from(ingredients).map((value) => ({ type: 'medicine', value }));
};

const detectConditionTriggers = ({
  profile,
  recentMetrics,
  latestLabs,
}) => {
  const triggers = [];

  // Diabetes: explicit flag OR HbA1c OR fasting glucose threshold
  const fastingGlucose = recentMetrics
    .filter(
      (m) =>
        m.bloodSugar?.value &&
        m.bloodSugar.type === 'fasting' &&
        daysAgo(m.date) <= 90
    )
    .map((m) => m.bloodSugar.value);
  const avgFasting =
    fastingGlucose.length >= 2
      ? fastingGlucose.reduce((s, v) => s + v, 0) / fastingGlucose.length
      : null;
  const hba1cValue = latestLabs?.hba1c?.value;
  if (
    profile.diabetesSettings?.enabled ||
    (hba1cValue !== undefined && hba1cValue >= 6.5) ||
    (avgFasting !== null && avgFasting >= 126)
  ) {
    triggers.push({ type: 'condition', value: 'diabetes' });
  }

  // Hypertension: avg BP over last 30 days
  const recentBp = recentMetrics
    .filter((m) => m.bloodPressure?.systolic && daysAgo(m.date) <= 30)
    .map((m) => m.bloodPressure);
  if (recentBp.length >= 2) {
    const avgSys = recentBp.reduce((s, b) => s + b.systolic, 0) / recentBp.length;
    const avgDia = recentBp.reduce((s, b) => s + b.diastolic, 0) / recentBp.length;
    if (avgSys >= 135 || avgDia >= 85) {
      triggers.push({ type: 'condition', value: 'hypertension' });
    }
  }

  // High cholesterol: latest LDL or total cholesterol high
  const ldl = latestLabs?.ldl?.value;
  const totalChol = latestLabs?.total_cholesterol?.value;
  if (
    (ldl !== undefined && ldl > 130) ||
    (totalChol !== undefined && totalChol > 240)
  ) {
    triggers.push({ type: 'condition', value: 'high-cholesterol' });
  }

  // Kidney impairment: creatinine flagged or eGFR < 60
  const creatFlag = latestLabs?.creatinine?.flag;
  const egfr = latestLabs?.egfr?.value;
  if (
    creatFlag === 'high' ||
    creatFlag === 'critical-high' ||
    (egfr !== undefined && egfr < 60)
  ) {
    triggers.push({ type: 'condition', value: 'kidney-impairment' });
  }

  return triggers;
};

const detectLifeStageTriggers = ({ profile }) => {
  const triggers = [];
  if (profile.lifeStage === 'pregnant') {
    triggers.push({ type: 'lifeStage', value: 'pregnant' });
  }
  if (profile.lifeStage === 'breastfeeding') {
    triggers.push({ type: 'lifeStage', value: 'breastfeeding' });
  }
  const age = ageFromDob(profile.dateOfBirth);
  if (age !== null && age >= 65) {
    triggers.push({ type: 'lifeStage', value: 'elderly' });
  }
  return triggers;
};

// ---------- Rule matching ----------

const matchRules = (triggers) => {
  // Build a trigger key set for O(1) lookup
  const triggerKeys = new Set(triggers.map((t) => `${t.type}:${t.value}`));

  const matched = [];
  const seen = new Set();
  for (const rule of rules) {
    const key = `${rule.trigger.type}:${rule.trigger.value}`;
    if (!triggerKeys.has(key)) continue;
    if (seen.has(rule.id)) continue;
    seen.add(rule.id);
    matched.push(rule);
  }
  return matched;
};

const SEVERITY_ORDER = { severe: 0, moderate: 1, info: 2 };
const CATEGORY_ORDER = [
  'medication',
  'food',
  'lifestyle',
  'monitoring',
  'symptoms-to-watch',
];

const sortAndGroup = (rulesList) => {
  const sorted = rulesList.slice().sort((a, b) => {
    const s = (SEVERITY_ORDER[a.severity] ?? 9) - (SEVERITY_ORDER[b.severity] ?? 9);
    if (s !== 0) return s;
    return (
      CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category)
    );
  });
  const groups = {};
  for (const c of CATEGORY_ORDER) groups[c] = [];
  for (const r of sorted) {
    if (!groups[r.category]) groups[r.category] = [];
    groups[r.category].push(r);
  }
  return groups;
};

const runPrecautions = (ctx) => {
  const medicineTriggers = detectMedicineTriggers(ctx.activeMeds);
  const conditionTriggers = detectConditionTriggers(ctx);
  const lifeStageTriggers = detectLifeStageTriggers(ctx);
  const triggers = [...medicineTriggers, ...conditionTriggers, ...lifeStageTriggers];

  const matched = matchRules(triggers);
  const grouped = sortAndGroup(matched);

  return {
    triggers,
    count: matched.length,
    byCategory: grouped,
    all: matched,
  };
};

module.exports = { runPrecautions };
