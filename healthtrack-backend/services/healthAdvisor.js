/**
 * Rule-based health advisor.
 *
 * Each rule receives a pre-built `ctx` object with the active profile's
 * recent data (metrics, meds, labs, glucose, appointments) and returns
 * either an insight or null.
 *
 * Insight shape:
 *   {
 *     id: stable-key,
 *     severity: 'critical' | 'warning' | 'info' | 'good',
 *     category: 'doing-well' | 'watch' | 'do-this-week',
 *     title, body, evidence, recommendation
 *   }
 *
 * Adding rules: append to RULES below. Each rule is independent — failing
 * silently is fine.
 *
 * Future: swap the whole engine for an LLM call by replacing `runAdvisor()`.
 * The output contract (3 buckets + score) stays the same.
 */

const avg = (arr) =>
  arr.length ? arr.reduce((s, v) => s + v, 0) / arr.length : null;
const round = (n, p = 1) => Math.round(n * 10 ** p) / 10 ** p;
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

// ---------- Individual rules ----------

const RULES = [
  // --- Blood pressure ---
  {
    id: 'bp-critical',
    run: (ctx) => {
      const last30 = ctx.metrics.filter(
        (m) => m.bloodPressure?.systolic && daysAgo(m.date) <= 30
      );
      if (!last30.length) return null;
      const crisis = last30.find(
        (m) =>
          m.bloodPressure.systolic >= 180 || m.bloodPressure.diastolic >= 120
      );
      if (!crisis) return null;
      return {
        severity: 'critical',
        category: 'do-this-week',
        title: 'Hypertensive crisis-range reading detected',
        body: `A reading of ${crisis.bloodPressure.systolic}/${crisis.bloodPressure.diastolic} on ${new Date(crisis.date).toDateString()} is in the hypertensive crisis range.`,
        evidence: { systolic: crisis.bloodPressure.systolic, diastolic: crisis.bloodPressure.diastolic, date: crisis.date },
        recommendation: 'Seek medical attention urgently if you have chest pain, breathlessness, or vision changes. Otherwise book an appointment with your doctor this week.',
      };
    },
  },
  {
    id: 'bp-trend',
    run: (ctx) => {
      const recent = ctx.metrics
        .filter((m) => m.bloodPressure?.systolic && daysAgo(m.date) <= 14)
        .map((m) => m.bloodPressure);
      if (recent.length < 3) return null;
      const sys = round(avg(recent.map((b) => b.systolic)));
      const dia = round(avg(recent.map((b) => b.diastolic)));
      if (sys >= 140 || dia >= 90) {
        return {
          severity: 'warning',
          category: 'watch',
          title: 'Blood pressure trending high',
          body: `Your average BP over the last 14 days is ${sys}/${dia} mmHg — Stage 2 hypertension by AHA guidelines.`,
          evidence: { avgSystolic: sys, avgDiastolic: dia, readings: recent.length },
          recommendation: 'Review with your doctor at your next visit. Consider reducing sodium, daily 30-min walks, and limiting alcohol.',
        };
      }
      if (sys >= 130 || dia >= 80) {
        return {
          severity: 'info',
          category: 'watch',
          title: 'BP slightly elevated',
          body: `Your average BP is ${sys}/${dia} mmHg — Stage 1 hypertension range.`,
          evidence: { avgSystolic: sys, avgDiastolic: dia, readings: recent.length },
          recommendation: 'Lifestyle changes (DASH diet, regular exercise, weight management) can usually bring this back to normal.',
        };
      }
      if (sys < 120 && dia < 80) {
        return {
          severity: 'good',
          category: 'doing-well',
          title: 'Blood pressure well controlled',
          body: `Average BP ${sys}/${dia} mmHg — within the optimal range.`,
          evidence: { avgSystolic: sys, avgDiastolic: dia, readings: recent.length },
          recommendation: 'Keep doing what you\'re doing.',
        };
      }
      return null;
    },
  },

  // --- Glucose / diabetes ---
  {
    id: 'glucose-fasting-high',
    run: (ctx) => {
      const fasting = ctx.metrics
        .filter(
          (m) =>
            m.bloodSugar?.value &&
            m.bloodSugar.type === 'fasting' &&
            daysAgo(m.date) <= 30
        )
        .map((m) => m.bloodSugar.value);
      if (fasting.length < 2) return null;
      const a = round(avg(fasting));
      if (a >= 126) {
        return {
          severity: 'warning',
          category: 'watch',
          title: 'Fasting glucose in diabetic range',
          body: `Average fasting glucose ${a} mg/dL over ${fasting.length} readings — consistent with diabetes (≥126 mg/dL on repeat testing).`,
          evidence: { avg: a, readings: fasting.length },
          recommendation: 'Confirm with HbA1c and consult your doctor. If already diagnosed, review your management plan.',
        };
      }
      if (a >= 100) {
        return {
          severity: 'info',
          category: 'watch',
          title: 'Fasting glucose elevated',
          body: `Average fasting glucose ${a} mg/dL — prediabetic range (100-125).`,
          evidence: { avg: a, readings: fasting.length },
          recommendation: 'Address with diet (low refined carbs), weight loss if applicable, and 150 min/week of moderate activity.',
        };
      }
      return null;
    },
  },
  {
    id: 'hba1c-from-labs',
    run: (ctx) => {
      const a1c = ctx.latestLabs?.hba1c;
      if (!a1c) return null;
      if (a1c.value >= 6.5) {
        return {
          severity: a1c.value >= 9 ? 'warning' : 'info',
          category: 'watch',
          title: `HbA1c ${a1c.value}% — ${a1c.value >= 9 ? 'poorly controlled' : 'above target'}`,
          body: `Last HbA1c was ${a1c.value}%${a1c.date ? ` on ${new Date(a1c.date).toDateString()}` : ''}. ADA target is generally <7% for most adults.`,
          evidence: { value: a1c.value, date: a1c.date },
          recommendation: 'Discuss medication adjustment, glucose monitoring frequency, and lifestyle plan with your doctor.',
        };
      }
      if (a1c.value < 5.7) {
        return {
          severity: 'good',
          category: 'doing-well',
          title: 'HbA1c in normal range',
          body: `HbA1c ${a1c.value}% — no signs of glucose dysregulation.`,
          evidence: { value: a1c.value, date: a1c.date },
          recommendation: 'Continue current habits.',
        };
      }
      return null;
    },
  },
  {
    id: 'diabetes-tir-low',
    run: (ctx) => {
      if (!ctx.diabetesSummary?.glucose) return null;
      const g = ctx.diabetesSummary.glucose;
      if (g.count < 14) return null; // not enough data
      if (g.timeInRange !== null && g.timeInRange < 70) {
        return {
          severity: g.timeInRange < 50 ? 'warning' : 'info',
          category: 'watch',
          title: `Time-in-range below target (${g.timeInRange}%)`,
          body: `Industry target for diabetics is ≥70% time-in-range. Your last 7 days were ${g.timeInRange}% with ${g.hypoEvents} hypos and ${g.hyperEvents} hypers.`,
          evidence: g,
          recommendation: 'Review insulin timing/dose, meal carbs, and exercise patterns with your endocrinologist.',
        };
      }
      if (g.timeInRange >= 70) {
        return {
          severity: 'good',
          category: 'doing-well',
          title: `Time-in-range at ${g.timeInRange}%`,
          body: 'You\'re meeting the industry-standard glycemic control target.',
          evidence: g,
          recommendation: 'Keep your current routine.',
        };
      }
      return null;
    },
  },

  // --- Lipids ---
  {
    id: 'ldl-high',
    run: (ctx) => {
      const ldl = ctx.latestLabs?.ldl;
      if (!ldl) return null;
      if (ldl.value > 160) {
        return {
          severity: 'warning',
          category: 'watch',
          title: 'LDL cholesterol high',
          body: `LDL ${ldl.value} mg/dL — high cardiovascular risk category (>160).`,
          evidence: { value: ldl.value, date: ldl.date },
          recommendation: 'Discuss statin therapy with your doctor. Reduce saturated fat, add soluble fiber, daily exercise.',
        };
      }
      if (ldl.value > 130) {
        return {
          severity: 'info',
          category: 'watch',
          title: 'LDL above optimal',
          body: `LDL ${ldl.value} mg/dL — borderline-high (130-159).`,
          evidence: { value: ldl.value, date: ldl.date },
          recommendation: 'Diet changes (Mediterranean pattern, less red meat) plus 150 min/wk aerobic exercise can drop this 10-15%.',
        };
      }
      return null;
    },
  },
  {
    id: 'hdl-low',
    run: (ctx) => {
      const hdl = ctx.latestLabs?.hdl;
      if (!hdl || hdl.value >= 40) return null;
      return {
        severity: 'info',
        category: 'watch',
        title: 'HDL ("good") cholesterol low',
        body: `HDL ${hdl.value} mg/dL — below the cardioprotective threshold of 40.`,
        evidence: { value: hdl.value, date: hdl.date },
        recommendation: 'Increase aerobic activity, quit smoking if applicable, and add healthy fats (olive oil, nuts, fatty fish).',
      };
    },
  },
  {
    id: 'triglycerides-high',
    run: (ctx) => {
      const tg = ctx.latestLabs?.triglycerides;
      if (!tg || tg.value < 200) return null;
      return {
        severity: tg.value >= 500 ? 'warning' : 'info',
        category: 'watch',
        title: 'Triglycerides elevated',
        body: `Triglycerides ${tg.value} mg/dL — ${tg.value >= 500 ? 'very high; pancreatitis risk' : 'high'}.`,
        evidence: { value: tg.value, date: tg.date },
        recommendation: 'Cut refined carbs and sugar, reduce alcohol, increase omega-3 intake.',
      };
    },
  },

  // --- BMI / weight ---
  {
    id: 'bmi-status',
    run: (ctx) => {
      if (!ctx.bmi) return null;
      if (ctx.bmi >= 30) {
        return {
          severity: 'warning',
          category: 'watch',
          title: `BMI ${round(ctx.bmi)} — obese range`,
          body: `Sustained weight at this BMI raises risk for type-2 diabetes, hypertension, and cardiovascular disease.`,
          evidence: { bmi: round(ctx.bmi) },
          recommendation: 'A 5-10% body-weight loss meaningfully reduces these risks. Combine 500-kcal/day deficit with strength + cardio training.',
        };
      }
      if (ctx.bmi >= 25) {
        return {
          severity: 'info',
          category: 'watch',
          title: `BMI ${round(ctx.bmi)} — overweight`,
          body: 'Modest weight reduction lowers risk for several chronic conditions.',
          evidence: { bmi: round(ctx.bmi) },
          recommendation: 'Aim for 3-5% weight loss through diet quality and consistent activity.',
        };
      }
      if (ctx.bmi >= 18.5 && ctx.bmi < 25) {
        return {
          severity: 'good',
          category: 'doing-well',
          title: 'Weight in healthy range',
          body: `BMI ${round(ctx.bmi)} — within the WHO healthy range.`,
          evidence: { bmi: round(ctx.bmi) },
          recommendation: 'Maintain current habits.',
        };
      }
      if (ctx.bmi < 18.5) {
        return {
          severity: 'info',
          category: 'watch',
          title: 'BMI in underweight range',
          body: `BMI ${round(ctx.bmi)} — below 18.5 carries its own risks (low bone density, immune function).`,
          evidence: { bmi: round(ctx.bmi) },
          recommendation: 'Discuss with your doctor; rule out underlying causes and increase calorie-dense nutritious foods.',
        };
      }
      return null;
    },
  },

  // --- Heart rate ---
  {
    id: 'resting-hr-high',
    run: (ctx) => {
      const recent = ctx.metrics
        .filter((m) => m.heartRate?.value && daysAgo(m.date) <= 30)
        .map((m) => m.heartRate.value);
      if (recent.length < 3) return null;
      const a = round(avg(recent));
      if (a > 100) {
        return {
          severity: 'warning',
          category: 'watch',
          title: 'Resting heart rate elevated',
          body: `Average resting HR ${a} bpm — tachycardia range.`,
          evidence: { avg: a, readings: recent.length },
          recommendation: 'Could indicate stress, dehydration, thyroid issues, or anemia. Mention to your doctor.',
        };
      }
      if (a < 50 && !ctx.athlete) {
        return {
          severity: 'info',
          category: 'watch',
          title: 'Resting heart rate low',
          body: `Average resting HR ${a} bpm.`,
          evidence: { avg: a },
          recommendation: 'Normal for trained athletes. Otherwise consider checking with your doctor, especially if you feel dizzy or fatigued.',
        };
      }
      return null;
    },
  },
  {
    id: 'oxygen-low',
    run: (ctx) => {
      const recent = ctx.metrics
        .filter((m) => m.oxygenLevel?.value && daysAgo(m.date) <= 14)
        .map((m) => m.oxygenLevel.value);
      if (!recent.length) return null;
      const min = Math.min(...recent);
      if (min < 92) {
        return {
          severity: 'warning',
          category: 'do-this-week',
          title: 'Low oxygen saturation detected',
          body: `Lowest SpO₂ reading was ${min}% — below the typical safe threshold of 92%.`,
          evidence: { min, readings: recent.length },
          recommendation: 'If reproducible, seek medical evaluation. Pulse oximeters can vary; re-measure after a few minutes of rest.',
        };
      }
      return null;
    },
  },

  // --- Vitamin D, B12, ferritin ---
  {
    id: 'vitamin-d-low',
    run: (ctx) => {
      const vd = ctx.latestLabs?.vitamin_d;
      if (!vd) return null;
      if (vd.value < 20) {
        return {
          severity: 'warning',
          category: 'do-this-week',
          title: 'Vitamin D deficient',
          body: `Vitamin D ${vd.value} ng/mL — deficiency (<20).`,
          evidence: { value: vd.value, date: vd.date },
          recommendation: 'Discuss supplementation (typically 60,000 IU/week for 8 weeks then maintenance). Daily 15-min sun exposure helps.',
        };
      }
      if (vd.value < 30) {
        return {
          severity: 'info',
          category: 'watch',
          title: 'Vitamin D insufficient',
          body: `Vitamin D ${vd.value} ng/mL — insufficient (20-29). Optimal is 30-100.`,
          evidence: { value: vd.value },
          recommendation: 'Supplement (1000-2000 IU/day) and get moderate sun exposure.',
        };
      }
      return null;
    },
  },
  {
    id: 'b12-low',
    run: (ctx) => {
      const b12 = ctx.latestLabs?.vitamin_b12;
      if (!b12 || b12.value >= 200) return null;
      return {
        severity: 'info',
        category: 'watch',
        title: 'Vitamin B12 low',
        body: `B12 ${b12.value} pg/mL — below normal (≥200).`,
        evidence: { value: b12.value },
        recommendation: 'Add B12-rich foods (eggs, dairy, fortified cereals). Vegetarians may need supplementation.',
      };
    },
  },

  // --- Medication adherence ---
  {
    id: 'adherence-low',
    run: (ctx) => {
      if (!ctx.adherence || ctx.adherence.expected < 7) return null;
      const pct = ctx.adherence.percent;
      if (pct < 80) {
        return {
          severity: 'warning',
          category: 'do-this-week',
          title: `Medication adherence ${pct}%`,
          body: `You logged ${ctx.adherence.taken} of ${ctx.adherence.expected} expected doses this month.`,
          evidence: ctx.adherence,
          recommendation: 'If reminders are not working, change timing, pair doses with daily habits (e.g., brushing teeth), or set a pillbox.',
        };
      }
      if (pct >= 95) {
        return {
          severity: 'good',
          category: 'doing-well',
          title: `Excellent medication adherence (${pct}%)`,
          body: 'Consistency is the single biggest driver of outcomes for chronic medications.',
          evidence: ctx.adherence,
          recommendation: 'Maintain your current routine.',
        };
      }
      return null;
    },
  },

  // --- Drug interactions ---
  {
    id: 'active-drug-interactions',
    run: (ctx) => {
      if (!ctx.activeInteractions?.length) return null;
      const severe = ctx.activeInteractions.filter((i) => i.severity === 'severe');
      return {
        severity: severe.length ? 'warning' : 'info',
        category: 'do-this-week',
        title: `${ctx.activeInteractions.length} drug interaction${ctx.activeInteractions.length === 1 ? '' : 's'} detected`,
        body: `Your current active medicines have ${severe.length} severe and ${ctx.activeInteractions.length - severe.length} moderate/minor interactions on record.`,
        evidence: { count: ctx.activeInteractions.length, severeCount: severe.length },
        recommendation: 'Review the Medicines page banner and discuss with your prescriber or pharmacist.',
      };
    },
  },

  // --- Preventive / freshness ---
  {
    id: 'no-recent-checkup',
    run: (ctx) => {
      if (!ctx.age || ctx.age < 18) return null;
      const last = ctx.lastCompletedAppointment;
      if (last && daysAgo(last.appointmentDate) <= 365) return null;
      return {
        severity: 'info',
        category: 'do-this-week',
        title: 'No completed checkup in the last year',
        body: 'Adults should have a general health checkup at least annually.',
        evidence: last
          ? { lastDate: last.appointmentDate, doctor: last.doctorName }
          : { lastDate: null },
        recommendation: 'Book a general physician appointment. Bring this report.',
      };
    },
  },
  {
    id: 'lipid-overdue',
    run: (ctx) => {
      if (!ctx.age || ctx.age < 35) return null;
      const lipid = ctx.latestLabs?.total_cholesterol || ctx.latestLabs?.ldl;
      if (lipid && daysAgo(lipid.date) <= 365) return null;
      return {
        severity: 'info',
        category: 'do-this-week',
        title: 'Lipid panel overdue',
        body: lipid
          ? `Your last lipid result was ${daysAgo(lipid.date)} days ago. Annual screening is recommended after 35.`
          : 'No lipid panel on file. Adults over 35 should have one annually.',
        evidence: { lastDate: lipid?.date || null },
        recommendation: 'Book a fasting lipid panel.',
      };
    },
  },
  {
    id: 'hba1c-overdue-if-diabetic',
    run: (ctx) => {
      if (!ctx.isDiabetic) return null;
      const a1c = ctx.latestLabs?.hba1c;
      if (a1c && daysAgo(a1c.date) <= 180) return null;
      return {
        severity: 'info',
        category: 'do-this-week',
        title: 'HbA1c overdue',
        body: a1c
          ? `Last HbA1c was ${daysAgo(a1c.date)} days ago. Diabetics should test every 3-6 months.`
          : 'No HbA1c on file but diabetes module is enabled.',
        evidence: { lastDate: a1c?.date || null },
        recommendation: 'Book an HbA1c test and update on lab-results.',
      };
    },
  },
];

// ---------- Engine ----------

const runAdvisor = async (ctx) => {
  const insights = [];
  for (const rule of RULES) {
    try {
      const result = await rule.run(ctx);
      if (result) {
        insights.push({ id: rule.id, ...result });
      }
    } catch (err) {
      // a buggy rule shouldn't crash the report
      console.error(`Rule ${rule.id} failed:`, err.message);
    }
  }
  return insights;
};

const bucketInsights = (insights) => {
  const order = { critical: 0, warning: 1, info: 2, good: 3 };
  const sorted = insights.slice().sort(
    (a, b) => (order[a.severity] ?? 9) - (order[b.severity] ?? 9)
  );
  return {
    doingWell: sorted.filter((i) => i.category === 'doing-well'),
    watch: sorted.filter((i) => i.category === 'watch'),
    doThisWeek: sorted.filter((i) => i.category === 'do-this-week'),
  };
};

module.exports = { runAdvisor, bucketInsights, ageFromDob };
