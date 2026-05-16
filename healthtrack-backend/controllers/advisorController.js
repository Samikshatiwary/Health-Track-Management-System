const HealthMetric = require('../models/HealthMetric');
const Medicine = require('../models/Medicine');
const MedicineLog = require('../models/MedicineLog');
const Appointment = require('../models/Appointment');
const LabResult = require('../models/LabResult');
const GlucoseReading = require('../models/GlucoseReading');

const calculateBMI = require('../utils/calculateBMI');
const {
  runAdvisor,
  bucketInsights,
  ageFromDob,
} = require('../services/healthAdvisor');
const { calculateHealthScore } = require('../services/healthScore');
const { summarizeGlucose } = require('../services/diabetesStats');
const { checkWithinList } = require('../services/interactionService');

// Compute medication adherence over the last 30 days.
// `expected` = sum of (active medicines' timings × days they were active).
const computeAdherence = async (profileId) => {
  const since = new Date();
  since.setDate(since.getDate() - 30);

  const medicines = await Medicine.find({
    profile: profileId,
    isActive: true,
    startDate: { $lte: new Date() },
    $or: [{ endDate: { $gte: since } }, { endDate: null }],
  });

  if (!medicines.length) return null;

  let expected = 0;
  for (const med of medicines) {
    const start = new Date(Math.max(new Date(med.startDate).getTime(), since.getTime()));
    const end = med.endDate ? new Date(med.endDate) : new Date();
    const daysActive = Math.max(
      0,
      Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
    );
    const dosesPerDay = (med.timings || []).filter(Boolean).length || 1;
    expected += daysActive * dosesPerDay;
  }

  const taken = await MedicineLog.countDocuments({
    profile: profileId,
    takenAt: { $gte: since },
  });

  const percent = expected
    ? Math.min(100, Math.round((taken / expected) * 100))
    : 0;
  return { taken, expected, percent };
};

// Build the latest snapshot of every biomarker we have for this profile.
// Returns { hba1c: { value, unit, flag, date }, ldl: {...}, ... }
const buildLatestLabs = async (profileId) => {
  const all = await LabResult.find({ profile: profileId })
    .sort({ date: -1 })
    .lean();
  const latest = {};
  for (const result of all) {
    if (!latest[result.biomarker]) {
      latest[result.biomarker] = result;
    }
  }
  return latest;
};

const buildLatestBMI = (profile, metrics) => {
  // Prefer the most recent weight reading combined with profile.height
  const heightCm = profile.height?.value;
  if (!heightCm) return null;
  const weighted = metrics
    .filter((m) => m.weight?.value)
    .sort((a, b) => new Date(b.date) - new Date(a.date));
  if (!weighted.length) return null;
  const weightKg = weighted[0].weight.value;
  const result = calculateBMI(weightKg, heightCm);
  return result?.bmi ? Number(result.bmi) : null;
};

exports.getReport = async (req, res) => {
  try {
    const profileId = req.profile._id;
    const days = Number(req.query.days || 90);
    const since = new Date();
    since.setDate(since.getDate() - days);

    // --- Gather all data in parallel ---
    const [
      metrics,
      latestLabs,
      activeMeds,
      adherence,
      lastCompletedAppointment,
      glucose,
    ] = await Promise.all([
      HealthMetric.find({
        profile: profileId,
        date: { $gte: since },
      })
        .sort({ date: -1 })
        .lean(),
      buildLatestLabs(profileId),
      Medicine.find({ profile: profileId, isActive: true }).lean(),
      computeAdherence(profileId),
      Appointment.findOne({
        profile: profileId,
        status: 'completed',
      })
        .sort({ appointmentDate: -1 })
        .lean(),
      GlucoseReading.find({
        profile: profileId,
        takenAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      })
        .sort({ takenAt: 1 })
        .lean(),
    ]);

    const profile = req.profile;
    const age = ageFromDob(profile.dateOfBirth);
    const bmi = buildLatestBMI(profile, metrics);
    const isDiabetic = !!profile.diabetesSettings?.enabled;
    const diabetesSummary = isDiabetic
      ? { glucose: summarizeGlucose(glucose, profile.diabetesSettings) }
      : null;
    const activeInteractions = checkWithinList(activeMeds);

    const ctx = {
      profile,
      age,
      gender: profile.gender,
      bmi,
      isDiabetic,
      metrics,
      latestLabs,
      activeMeds,
      activeInteractions,
      adherence,
      lastCompletedAppointment,
      diabetesSummary,
    };

    // --- Run rules + score ---
    const insights = await runAdvisor(ctx);
    const buckets = bucketInsights(insights);
    const score = calculateHealthScore(ctx);

    res.json({
      success: true,
      data: {
        score,
        ...buckets,
        meta: {
          profileName: profile.name,
          age,
          gender: profile.gender,
          generatedAt: new Date().toISOString(),
          periodDays: days,
          dataPoints: {
            metrics: metrics.length,
            labs: Object.keys(latestLabs).length,
            activeMeds: activeMeds.length,
            adherenceDoses: adherence?.expected ?? 0,
            glucoseReadings: glucose.length,
          },
        },
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
