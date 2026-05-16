const Medicine = require('../models/Medicine');
const MedicineLog = require('../models/MedicineLog');
const sendEmail = require('../services/emailService');
const paginate = require('../utils/paginate');
const {
  checkPair,
  checkAgainstList,
  checkWithinList,
} = require('../services/interactionService');


exports.addMedicine = async (req, res) => {
  try {
    // Surface interactions against the profile's other ACTIVE medicines.
    // Non-blocking: warnings are returned alongside the created record so the
    // user can review and undo if needed.
    const existingActive = await Medicine.find({
      profile: req.profile._id,
      isActive: true,
    }).select('_id name');

    const interactionWarnings = checkAgainstList(req.body.name, existingActive);

    const medicine = await Medicine.create({
      ...req.body,
      profile: req.profile._id,
      user: req.user._id,
    });

    res.status(201).json({
      success: true,
      data: medicine,
      interactionWarnings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


exports.getMedicines = async (req, res) => {
  try {
    const { isActive, page, limit } = req.query;

    let query = { profile: req.profile._id };

    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }

    const { items, pagination } = await paginate(Medicine, query, {
      page,
      limit,
      sort: { createdAt: -1 },
    });

    res.json({
      success: true,
      count: items.length,
      pagination,
      data: items,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


exports.getMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.findOne({
      _id: req.params.id,
      profile: req.profile._id,
    });

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: 'Medicine not found',
      });
    }

    res.json({
      success: true,
      data: medicine,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


exports.updateMedicine = async (req, res) => {
  try {
    let medicine = await Medicine.findOne({
      _id: req.params.id,
      profile: req.profile._id,
    });

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: 'Medicine not found',
      });
    }

    medicine = await Medicine.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    // Re-check interactions in case the name changed or the medicine was
    // re-activated. Excludes the medicine itself from the comparison.
    let interactionWarnings = [];
    if (medicine.isActive) {
      const others = await Medicine.find({
        profile: req.profile._id,
        isActive: true,
        _id: { $ne: medicine._id },
      }).select('_id name');
      interactionWarnings = checkAgainstList(medicine.name, others);
    }

    res.json({
      success: true,
      data: medicine,
      interactionWarnings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


exports.deleteMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.findOne({
      _id: req.params.id,
      profile: req.profile._id,
    });

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: 'Medicine not found',
      });
    }

    await medicine.deleteOne();
    await MedicineLog.deleteMany({ medicine: medicine._id });

    res.json({
      success: true,
      message: 'Medicine deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


exports.getTodayMedicines = async (req, res) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(startOfDay);
    endOfDay.setHours(23, 59, 59, 999);

    const medicines = await Medicine.find({
      profile: req.profile._id,
      isActive: true,
      startDate: { $lte: endOfDay },
      $or: [{ endDate: { $gte: startOfDay } }, { endDate: null }],
    }).sort({ 'timings.0': 1 });

    const todaysLogs = await MedicineLog.find({
      profile: req.profile._id,
      medicine: { $in: medicines.map((m) => m._id) },
      takenAt: { $gte: startOfDay, $lte: endOfDay },
    }).select('medicine scheduledTime takenAt');

    const logsByMedicine = todaysLogs.reduce((acc, log) => {
      const key = log.medicine.toString();
      if (!acc[key]) acc[key] = [];
      acc[key].push({
        _id: log._id,
        scheduledTime: log.scheduledTime,
        takenAt: log.takenAt,
      });
      return acc;
    }, {});

    const data = medicines.map((medicine) => {
      const taken = logsByMedicine[medicine._id.toString()] || [];
      const takenSlots = taken
        .map((log) => log.scheduledTime)
        .filter(Boolean);
      return {
        ...medicine.toObject(),
        todayLogs: taken,
        takenSlots,
      };
    });

    res.json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.markMedicineTaken = async (req, res) => {
  try {
    const medicine = await Medicine.findOne({
      _id: req.params.id,
      profile: req.profile._id,
    });

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: 'Medicine not found',
      });
    }

    const { scheduledTime, notes, takenAt } = req.body;

    const log = await MedicineLog.create({
      profile: req.profile._id,
      user: req.user._id,
      medicine: medicine._id,
      scheduledTime,
      notes,
      takenAt: takenAt || Date.now(),
    });

    res.status(201).json({
      success: true,
      message: 'Medicine marked as taken',
      data: { medicine, log },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Preview interactions for a candidate drug name against the profile's
// active medicines. Used by MedicineForm while the user is still typing.
exports.previewInteractions = async (req, res) => {
  try {
    const { name, excludeMedicineId } = req.body;
    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Drug name is required',
      });
    }

    const filter = {
      profile: req.profile._id,
      isActive: true,
    };
    if (excludeMedicineId) {
      filter._id = { $ne: excludeMedicineId };
    }

    const existingActive = await Medicine.find(filter).select('_id name');
    const warnings = checkAgainstList(name, existingActive);

    res.json({
      success: true,
      count: warnings.length,
      data: warnings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Audit every pair of active medicines on the profile. Used for the
// "current interactions" warning banner on the Medicines page.
exports.getActiveInteractions = async (req, res) => {
  try {
    const active = await Medicine.find({
      profile: req.profile._id,
      isActive: true,
    }).select('_id name');

    const warnings = checkWithinList(active);

    res.json({
      success: true,
      count: warnings.length,
      data: warnings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getMedicineHistory = async (req, res) => {
  try {
    const { startDate, endDate, limit = 100 } = req.query;

    const medicine = await Medicine.findOne({
      _id: req.params.id,
      profile: req.profile._id,
    });

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: 'Medicine not found',
      });
    }

    const query = { profile: req.profile._id, medicine: medicine._id };
    if (startDate || endDate) {
      query.takenAt = {};
      if (startDate) query.takenAt.$gte = new Date(startDate);
      if (endDate) query.takenAt.$lte = new Date(endDate);
    }

    const logs = await MedicineLog.find(query)
      .sort({ takenAt: -1 })
      .limit(Number(limit));

    res.json({
      success: true,
      count: logs.length,
      data: logs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};