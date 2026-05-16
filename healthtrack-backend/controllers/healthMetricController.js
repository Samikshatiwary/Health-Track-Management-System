const HealthMetric = require('../models/HealthMetric');
const calculateBMI = require('../utils/calculateBMI');
const paginate = require('../utils/paginate');


exports.addHealthMetric = async (req, res) => {
  try {
    const healthMetric = await HealthMetric.create({
      ...req.body,
      profile: req.profile._id,
      user: req.user._id,
    });

    res.status(201).json({
      success: true,
      data: healthMetric,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


exports.getHealthMetrics = async (req, res) => {
  try {
    const { startDate, endDate, page, limit } = req.query;

    let query = { profile: req.profile._id };

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const { items, pagination } = await paginate(HealthMetric, query, {
      page,
      limit: limit || 20,
      sort: { date: -1 },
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


exports.getHealthMetric = async (req, res) => {
  try {
    const healthMetric = await HealthMetric.findOne({
      _id: req.params.id,
      profile: req.profile._id,
    });

    if (!healthMetric) {
      return res.status(404).json({
        success: false,
        message: 'Health metric not found',
      });
    }

    res.json({
      success: true,
      data: healthMetric,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


exports.updateHealthMetric = async (req, res) => {
  try {
    let healthMetric = await HealthMetric.findOne({
      _id: req.params.id,
      profile: req.profile._id,
    });

    if (!healthMetric) {
      return res.status(404).json({
        success: false,
        message: 'Health metric not found',
      });
    }

    healthMetric = await HealthMetric.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    res.json({
      success: true,
      data: healthMetric,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


exports.deleteHealthMetric = async (req, res) => {
  try {
    const healthMetric = await HealthMetric.findOne({
      _id: req.params.id,
      profile: req.profile._id,
    });

    if (!healthMetric) {
      return res.status(404).json({
        success: false,
        message: 'Health metric not found',
      });
    }

    await healthMetric.deleteOne();

    res.json({
      success: true,
      message: 'Health metric deleted',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


exports.getBMI = async (req, res) => {
  try {
    const { weight, height } = req.body;

    if (!weight || !height) {
      return res.status(400).json({
        success: false,
        message: 'Please provide weight and height',
      });
    }

    const bmiData = calculateBMI(weight, height);

    res.json({
      success: true,
      data: bmiData,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


exports.getHealthStatistics = async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const metrics = await HealthMetric.find({
      profile: req.profile._id,
      date: { $gte: startDate },
    }).sort({ date: 1 });

    // Calculate averages
    const stats = {
      totalRecords: metrics.length,
      averages: {
        weight: 0,
        heartRate: 0,
        bloodPressureSystolic: 0,
        bloodPressureDiastolic: 0,
      },
      trends: {
        weight: [],
        heartRate: [],
        bloodPressure: [],
      },
    };

    let weightSum = 0, weightCount = 0;
    let heartRateSum = 0, heartRateCount = 0;
    let bpSystolicSum = 0, bpDiastolicSum = 0, bpCount = 0;

    metrics.forEach((metric) => {
      if (metric.weight?.value) {
        weightSum += metric.weight.value;
        weightCount++;
        stats.trends.weight.push({
          date: metric.date,
          value: metric.weight.value,
        });
      }

      if (metric.heartRate?.value) {
        heartRateSum += metric.heartRate.value;
        heartRateCount++;
        stats.trends.heartRate.push({
          date: metric.date,
          value: metric.heartRate.value,
        });
      }

      if (metric.bloodPressure?.systolic && metric.bloodPressure?.diastolic) {
        bpSystolicSum += metric.bloodPressure.systolic;
        bpDiastolicSum += metric.bloodPressure.diastolic;
        bpCount++;
        stats.trends.bloodPressure.push({
          date: metric.date,
          systolic: metric.bloodPressure.systolic,
          diastolic: metric.bloodPressure.diastolic,
        });
      }
    });

    if (weightCount > 0)
      stats.averages.weight = (weightSum / weightCount).toFixed(1);
    if (heartRateCount > 0)
      stats.averages.heartRate = Math.round(heartRateSum / heartRateCount);
    if (bpCount > 0) {
      stats.averages.bloodPressureSystolic = Math.round(bpSystolicSum / bpCount);
      stats.averages.bloodPressureDiastolic = Math.round(bpDiastolicSum / bpCount);
    }

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};