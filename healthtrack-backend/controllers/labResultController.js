const fs = require('fs').promises;
const LabResult = require('../models/LabResult');
const paginate = require('../utils/paginate');
const { recognizeImage } = require('../services/ocrService');
const {
  parseLabReport,
  listBiomarkers,
  determineFlag,
} = require('../services/labReportParser');

// Upload an image, OCR it, parse known biomarkers, return extracted candidates.
// This endpoint never writes to the database — the user reviews the output and
// commits via POST /api/lab-results.
exports.extractFromImage = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'Image file is required',
    });
  }

  if (!req.file.mimetype.startsWith('image/')) {
    await fs.unlink(req.file.path).catch(() => {});
    return res.status(400).json({
      success: false,
      message: 'Only images (JPG, PNG, GIF) are supported. PDF support coming soon.',
    });
  }

  try {
    const rawText = await recognizeImage(req.file.path);
    const gender = req.profile?.gender || 'default';
    const extracted = parseLabReport(rawText, { gender });

    res.json({
      success: true,
      data: {
        rawText,
        extracted,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: `OCR failed: ${error.message}`,
    });
  } finally {
    fs.unlink(req.file.path).catch(() => {});
  }
};

exports.getBiomarkers = async (req, res) => {
  res.json({ success: true, data: listBiomarkers() });
};

// Save one or many results. Body can be { ...singleResult } or { results: [...] }.
// Each entry needs at least { biomarker, value, date? }.
exports.createLabResults = async (req, res) => {
  try {
    const inputs = Array.isArray(req.body.results)
      ? req.body.results
      : [req.body];

    const docs = inputs.map((entry) => {
      const flag =
        entry.flag || determineFlag(entry.value, entry.referenceRange);
      return {
        ...entry,
        profile: req.profile._id,
        user: req.user._id,
        flag,
        date: entry.date || new Date(),
        source: entry.source || 'manual',
      };
    });

    const saved = await LabResult.insertMany(docs);
    res.status(201).json({ success: true, count: saved.length, data: saved });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getLabResults = async (req, res) => {
  try {
    const { biomarker, startDate, endDate, page, limit } = req.query;

    const query = { profile: req.profile._id };
    if (biomarker) query.biomarker = biomarker;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const { items, pagination } = await paginate(LabResult, query, {
      page,
      limit,
      sort: { date: -1 },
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

exports.getLabResult = async (req, res) => {
  try {
    const result = await LabResult.findOne({
      _id: req.params.id,
      profile: req.profile._id,
    });
    if (!result) {
      return res
        .status(404)
        .json({ success: false, message: 'Lab result not found' });
    }
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateLabResult = async (req, res) => {
  try {
    const result = await LabResult.findOne({
      _id: req.params.id,
      profile: req.profile._id,
    });
    if (!result) {
      return res
        .status(404)
        .json({ success: false, message: 'Lab result not found' });
    }
    const { profile, user, ...patch } = req.body;
    Object.assign(result, patch);
    if (patch.value !== undefined || patch.referenceRange !== undefined) {
      result.flag = determineFlag(result.value, result.referenceRange);
    }
    await result.save();
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteLabResult = async (req, res) => {
  try {
    const result = await LabResult.findOne({
      _id: req.params.id,
      profile: req.profile._id,
    });
    if (!result) {
      return res
        .status(404)
        .json({ success: false, message: 'Lab result not found' });
    }
    await result.deleteOne();
    res.json({ success: true, message: 'Lab result deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Time series for a single biomarker on the active profile.
// Used by the per-biomarker trend chart.
exports.getTrend = async (req, res) => {
  try {
    const { biomarker } = req.params;
    const { months = 12 } = req.query;
    const since = new Date();
    since.setMonth(since.getMonth() - Number(months));

    const series = await LabResult.find({
      profile: req.profile._id,
      biomarker,
      date: { $gte: since },
    })
      .sort({ date: 1 })
      .select('date value unit referenceRange flag');

    res.json({ success: true, count: series.length, data: series });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
