const HealthMetric = require('../models/HealthMetric');
const Medicine = require('../models/Medicine');
const LabResult = require('../models/LabResult');
const { runPrecautions } = require('../services/precautionsService');

// Pull the latest reading per biomarker for this profile — same pattern
// used by the health-advisor controller.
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

exports.getPrecautions = async (req, res) => {
  try {
    const profileId = req.profile._id;
    const since = new Date();
    since.setDate(since.getDate() - 90);

    const [recentMetrics, activeMeds, latestLabs] = await Promise.all([
      HealthMetric.find({ profile: profileId, date: { $gte: since } })
        .sort({ date: -1 })
        .lean(),
      Medicine.find({ profile: profileId, isActive: true }).lean(),
      buildLatestLabs(profileId),
    ]);

    const result = runPrecautions({
      profile: req.profile,
      recentMetrics,
      activeMeds,
      latestLabs,
    });

    res.json({
      success: true,
      data: {
        ...result,
        meta: {
          profileName: req.profile.name,
          lifeStage: req.profile.lifeStage,
          activeMedsCount: activeMeds.length,
          generatedAt: new Date().toISOString(),
        },
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
