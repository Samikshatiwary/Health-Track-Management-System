/**
 * Composite health score 0-100.
 *
 * Components, each scored 0-100 then weighted. Missing components are
 * dropped and remaining weights renormalized so a new user with sparse
 * data still gets a meaningful score from what's available.
 */

const clamp = (n, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, n));
const daysAgo = (date) =>
  Math.floor((Date.now() - new Date(date).getTime()) / (1000 * 60 * 60 * 24));

// --- Component scorers — each returns 0-100 or null if not applicable ---

const scoreBp = (metrics) => {
  const recent = metrics
    .filter((m) => m.bloodPressure?.systolic && daysAgo(m.date) <= 30)
    .map((m) => m.bloodPressure);
  if (!recent.length) return null;
  const sys = recent.reduce((s, b) => s + b.systolic, 0) / recent.length;
  const dia = recent.reduce((s, b) => s + b.diastolic, 0) / recent.length;
  // Optimal <120/80 → 100; crisis ≥180/120 → 0; linear in between
  const sysScore = clamp(100 - (sys - 110) * 2);
  const diaScore = clamp(100 - (dia - 70) * 2);
  return Math.round((sysScore + diaScore) / 2);
};

const scoreBmi = (bmi) => {
  if (!bmi) return null;
  // Peak at 22 (middle of 18.5-24.9). Deduct as we move away.
  const distance = Math.abs(bmi - 22);
  return clamp(100 - distance * 5);
};

const scoreGlucose = (ctx) => {
  // Diabetic: use TIR if we have enough readings
  if (ctx.isDiabetic && ctx.diabetesSummary?.glucose?.count >= 14) {
    const tir = ctx.diabetesSummary.glucose.timeInRange ?? 0;
    return Math.round(tir); // TIR % maps directly to score
  }
  // Non-diabetic: use fasting glucose if logged
  const fasting = ctx.metrics
    .filter(
      (m) =>
        m.bloodSugar?.value &&
        m.bloodSugar.type === 'fasting' &&
        daysAgo(m.date) <= 90
    )
    .map((m) => m.bloodSugar.value);
  if (!fasting.length) return null;
  const a = fasting.reduce((s, v) => s + v, 0) / fasting.length;
  // 70-100 = 100; 100-125 prediabetic ramp; 126+ = lower
  if (a < 100) return 100;
  if (a < 126) return Math.round(100 - (a - 100) * 1.5);
  return Math.round(clamp(60 - (a - 126) * 2));
};

const scoreAdherence = (adherence) => {
  if (!adherence || adherence.expected < 7) return null;
  return Math.round(adherence.percent);
};

const scoreLabs = (latestLabs) => {
  if (!latestLabs) return null;
  const flagsToScore = {
    normal: 100,
    low: 60,
    high: 60,
    'critical-low': 20,
    'critical-high': 20,
    unknown: null,
  };
  const usable = Object.values(latestLabs)
    .map((l) => flagsToScore[l.flag])
    .filter((v) => v !== null && v !== undefined);
  if (!usable.length) return null;
  return Math.round(usable.reduce((s, v) => s + v, 0) / usable.length);
};

const scorePreventive = (ctx) => {
  if (!ctx.age || ctx.age < 18) return null;
  let score = 100;
  // Penalize if no recent checkup
  const last = ctx.lastCompletedAppointment;
  if (!last || daysAgo(last.appointmentDate) > 365) score -= 30;
  // Penalize if 35+ and no lipid panel in last year
  if (ctx.age >= 35) {
    const lipid = ctx.latestLabs?.total_cholesterol || ctx.latestLabs?.ldl;
    if (!lipid || daysAgo(lipid.date) > 365) score -= 20;
  }
  // Penalize diabetics with overdue HbA1c
  if (ctx.isDiabetic) {
    const a1c = ctx.latestLabs?.hba1c;
    if (!a1c || daysAgo(a1c.date) > 180) score -= 20;
  }
  return clamp(score);
};

// --- Composite ---

const WEIGHTS = {
  bp: 25,
  bmi: 15,
  glucose: 20,
  adherence: 15,
  labs: 15,
  preventive: 10,
};

const calculateHealthScore = (ctx) => {
  const components = {
    bp: scoreBp(ctx.metrics),
    bmi: scoreBmi(ctx.bmi),
    glucose: scoreGlucose(ctx),
    adherence: scoreAdherence(ctx.adherence),
    labs: scoreLabs(ctx.latestLabs),
    preventive: scorePreventive(ctx),
  };

  let weightedSum = 0;
  let totalWeight = 0;
  for (const [key, value] of Object.entries(components)) {
    if (value === null || value === undefined) continue;
    weightedSum += value * WEIGHTS[key];
    totalWeight += WEIGHTS[key];
  }

  const composite = totalWeight ? Math.round(weightedSum / totalWeight) : null;

  return {
    composite,
    components,
    weights: WEIGHTS,
    confidence: totalWeight / Object.values(WEIGHTS).reduce((a, b) => a + b, 0), // 0-1
  };
};

module.exports = { calculateHealthScore };
