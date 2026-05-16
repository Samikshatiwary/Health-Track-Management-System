const GlucoseReading = require('../models/GlucoseReading');
const InsulinDose = require('../models/InsulinDose');
const Profile = require('../models/Profile');
const paginate = require('../utils/paginate');
const {
  summarizeGlucose,
  summarizeInsulin,
} = require('../services/diabetesStats');

// ---------- Glucose readings ----------

exports.addGlucoseReading = async (req, res) => {
  try {
    const reading = await GlucoseReading.create({
      ...req.body,
      profile: req.profile._id,
      user: req.user._id,
    });
    res.status(201).json({ success: true, data: reading });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getGlucoseReadings = async (req, res) => {
  try {
    const { startDate, endDate, mealContext, page, limit } = req.query;

    const query = { profile: req.profile._id };
    if (mealContext) query.mealContext = mealContext;
    if (startDate || endDate) {
      query.takenAt = {};
      if (startDate) query.takenAt.$gte = new Date(startDate);
      if (endDate) query.takenAt.$lte = new Date(endDate);
    }

    const { items, pagination } = await paginate(GlucoseReading, query, {
      page,
      limit: limit || 50,
      sort: { takenAt: -1 },
    });

    res.json({
      success: true,
      count: items.length,
      pagination,
      data: items,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateGlucoseReading = async (req, res) => {
  try {
    const reading = await GlucoseReading.findOne({
      _id: req.params.id,
      profile: req.profile._id,
    });
    if (!reading) {
      return res
        .status(404)
        .json({ success: false, message: 'Reading not found' });
    }
    const { profile, user, ...patch } = req.body;
    Object.assign(reading, patch);
    await reading.save();
    res.json({ success: true, data: reading });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteGlucoseReading = async (req, res) => {
  try {
    const reading = await GlucoseReading.findOne({
      _id: req.params.id,
      profile: req.profile._id,
    });
    if (!reading) {
      return res
        .status(404)
        .json({ success: false, message: 'Reading not found' });
    }
    await reading.deleteOne();
    res.json({ success: true, message: 'Reading deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------- Insulin doses ----------

exports.addInsulinDose = async (req, res) => {
  try {
    const dose = await InsulinDose.create({
      ...req.body,
      profile: req.profile._id,
      user: req.user._id,
    });
    res.status(201).json({ success: true, data: dose });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getInsulinDoses = async (req, res) => {
  try {
    const { startDate, endDate, type, page, limit } = req.query;
    const query = { profile: req.profile._id };
    if (type) query.type = type;
    if (startDate || endDate) {
      query.takenAt = {};
      if (startDate) query.takenAt.$gte = new Date(startDate);
      if (endDate) query.takenAt.$lte = new Date(endDate);
    }

    const { items, pagination } = await paginate(InsulinDose, query, {
      page,
      limit: limit || 50,
      sort: { takenAt: -1 },
    });

    res.json({
      success: true,
      count: items.length,
      pagination,
      data: items,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateInsulinDose = async (req, res) => {
  try {
    const dose = await InsulinDose.findOne({
      _id: req.params.id,
      profile: req.profile._id,
    });
    if (!dose) {
      return res
        .status(404)
        .json({ success: false, message: 'Dose not found' });
    }
    const { profile, user, ...patch } = req.body;
    Object.assign(dose, patch);
    await dose.save();
    res.json({ success: true, data: dose });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteInsulinDose = async (req, res) => {
  try {
    const dose = await InsulinDose.findOne({
      _id: req.params.id,
      profile: req.profile._id,
    });
    if (!dose) {
      return res
        .status(404)
        .json({ success: false, message: 'Dose not found' });
    }
    await dose.deleteOne();
    res.json({ success: true, message: 'Dose deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------- Diabetes settings on profile ----------

exports.getSettings = async (req, res) => {
  res.json({
    success: true,
    data: req.profile.diabetesSettings || {},
  });
};

exports.updateSettings = async (req, res) => {
  try {
    const profile = await Profile.findById(req.profile._id);
    if (!profile) {
      return res
        .status(404)
        .json({ success: false, message: 'Profile not found' });
    }
    profile.diabetesSettings = {
      ...profile.diabetesSettings?.toObject?.(),
      ...req.body,
    };
    await profile.save();
    res.json({ success: true, data: profile.diabetesSettings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------- Summary endpoint (TIR, eA1c, hypo/hyper counts, insulin totals) ----------

exports.getSummary = async (req, res) => {
  try {
    const days = Number(req.query.days || 7);
    const since = new Date();
    since.setDate(since.getDate() - days);

    const [glucose, insulin] = await Promise.all([
      GlucoseReading.find({
        profile: req.profile._id,
        takenAt: { $gte: since },
      }).sort({ takenAt: 1 }),
      InsulinDose.find({
        profile: req.profile._id,
        takenAt: { $gte: since },
      }).sort({ takenAt: 1 }),
    ]);

    const settings = req.profile.diabetesSettings || {};
    const glucoseStats = summarizeGlucose(glucose, settings);
    const insulinStats = summarizeInsulin(insulin);

    res.json({
      success: true,
      data: {
        days,
        glucose: glucoseStats,
        insulin: insulinStats,
        settings: {
          targetLow: settings.targetLow ?? 80,
          targetHigh: settings.targetHigh ?? 180,
          hypoThreshold: settings.hypoThreshold ?? 70,
          glucoseUnit: settings.glucoseUnit ?? 'mg/dL',
        },
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
