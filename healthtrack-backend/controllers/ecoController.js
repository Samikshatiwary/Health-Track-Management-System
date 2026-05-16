const EcoActivity = require('../models/EcoActivity');
const paginate = require('../utils/paginate');
const factors = require('../data/ecoFactors.json');

const factorIndex = new Map(factors.map((f) => [f.key, f]));

// India per-capita annual emissions ~1.9 t CO2e; weekly ≈ 36 kg.
// Global per-capita ≈ 4.7 t/yr; weekly ≈ 90 kg.
const BENCHMARKS = {
  indiaWeekly: 36,
  globalWeekly: 90,
  parisAlignedWeekly: 23, // 1.2 t/yr per person to keep warming under 1.5°C
};

exports.getCatalog = (req, res) => {
  res.json({ success: true, data: factors });
};

exports.logActivity = async (req, res) => {
  try {
    const { activityKey, quantity, date, notes } = req.body;
    const factor = factorIndex.get(activityKey);
    if (!factor) {
      return res.status(400).json({
        success: false,
        message: 'Unknown activity. See /api/eco/catalog for valid keys.',
      });
    }
    const q = Number(quantity);
    if (!Number.isFinite(q) || q < 0) {
      return res
        .status(400)
        .json({ success: false, message: 'Quantity must be a positive number' });
    }

    const entry = await EcoActivity.create({
      profile: req.profile._id,
      user: req.user._id,
      date: date || new Date(),
      category: factor.category,
      activityKey,
      label: factor.label,
      quantity: q,
      unit: factor.unit,
      co2eKg: Math.round(q * factor.factorKgPerUnit * 100) / 100,
      notes,
    });
    res.status(201).json({ success: true, data: entry });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.listActivities = async (req, res) => {
  try {
    const { startDate, endDate, category, page, limit } = req.query;
    const query = { profile: req.profile._id };
    if (category) query.category = category;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }
    const { items, pagination } = await paginate(EcoActivity, query, {
      page,
      limit,
      sort: { date: -1 },
    });
    res.json({ success: true, count: items.length, pagination, data: items });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteActivity = async (req, res) => {
  try {
    const entry = await EcoActivity.findOne({
      _id: req.params.id,
      profile: req.profile._id,
    });
    if (!entry)
      return res.status(404).json({ success: false, message: 'Not found' });
    await entry.deleteOne();
    res.json({ success: true, message: 'Entry deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.summary = async (req, res) => {
  try {
    const days = Number(req.query.days || 7);
    const since = new Date();
    since.setDate(since.getDate() - days);

    const entries = await EcoActivity.find({
      profile: req.profile._id,
      date: { $gte: since },
    }).sort({ date: -1 });

    const total = entries.reduce((s, e) => s + (e.co2eKg || 0), 0);
    const byCategory = entries.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + (e.co2eKg || 0);
      return acc;
    }, {});

    // Daily series for charting
    const byDay = {};
    for (const e of entries) {
      const dayKey = new Date(e.date).toISOString().slice(0, 10);
      byDay[dayKey] = (byDay[dayKey] || 0) + (e.co2eKg || 0);
    }
    const series = Object.entries(byDay)
      .map(([date, kg]) => ({
        date,
        kg: Math.round(kg * 100) / 100,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    const totalRounded = Math.round(total * 10) / 10;
    const weeklyEquivalent = (totalRounded / days) * 7;

    res.json({
      success: true,
      data: {
        days,
        total: totalRounded,
        weeklyEquivalent: Math.round(weeklyEquivalent * 10) / 10,
        byCategory: Object.fromEntries(
          Object.entries(byCategory).map(([k, v]) => [
            k,
            Math.round(v * 10) / 10,
          ])
        ),
        series,
        count: entries.length,
        benchmarks: BENCHMARKS,
        comparison: {
          vsIndia: Math.round((weeklyEquivalent / BENCHMARKS.indiaWeekly) * 100),
          vsGlobal: Math.round((weeklyEquivalent / BENCHMARKS.globalWeekly) * 100),
          vsParis: Math.round((weeklyEquivalent / BENCHMARKS.parisAlignedWeekly) * 100),
        },
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
