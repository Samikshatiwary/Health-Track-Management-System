const RoutinePlan = require('../models/RoutinePlan');
const RoutineCheckin = require('../models/RoutineCheckin');
const HealthMetric = require('../models/HealthMetric');
const Medicine = require('../models/Medicine');
const { generateRoutine } = require('../services/routineGenerator');

const startOfDay = (d = new Date()) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};

// Build today's checkin items from the matching day's plan blocks plus the
// numeric daily targets. Each block becomes a tickable item; targets become
// progress items with `targetValue` for slider/number entry.
const buildTodayItemsFromPlan = (plan) => {
  const dow = new Date().getDay();
  const today = plan.schedule.find((d) => d.dayOfWeek === dow);
  const items = [];

  if (today) {
    for (const block of today.blocks) {
      items.push({
        key: `${block.kind}-${block.label}`.toLowerCase().replace(/\s+/g, '-'),
        label: block.label,
        target: block.target,
        completed: false,
      });
    }
  }

  // Numeric daily targets get their own progress items
  const t = plan.targets || {};
  if (t.waterMl)
    items.push({
      key: 'daily-water',
      label: 'Water intake',
      target: `${t.waterMl} ml`,
      targetValue: t.waterMl,
      actualValue: 0,
      completed: false,
    });
  if (t.steps)
    items.push({
      key: 'daily-steps',
      label: 'Steps',
      target: `${t.steps.toLocaleString()} steps`,
      targetValue: t.steps,
      actualValue: 0,
      completed: false,
    });
  if (t.sleepHours)
    items.push({
      key: 'daily-sleep',
      label: 'Sleep',
      target: `${t.sleepHours} hours`,
      targetValue: t.sleepHours,
      actualValue: 0,
      completed: false,
    });
  if (t.calories)
    items.push({
      key: 'daily-calories',
      label: 'Calories',
      target: `~${t.calories} kcal`,
      targetValue: t.calories,
      actualValue: 0,
      completed: false,
    });

  return items;
};

// --- Plan endpoints ---

exports.getActivePlan = async (req, res) => {
  try {
    const plan = await RoutinePlan.findOne({
      profile: req.profile._id,
      status: 'active',
    }).sort({ createdAt: -1 });
    res.json({ success: true, data: plan });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.generatePlan = async (req, res) => {
  try {
    const since = new Date();
    since.setDate(since.getDate() - 30);

    const [recentMetrics, activeMeds] = await Promise.all([
      HealthMetric.find({ profile: req.profile._id, date: { $gte: since } })
        .sort({ date: -1 })
        .limit(60)
        .lean(),
      Medicine.find({ profile: req.profile._id, isActive: true }).lean(),
    ]);

    const generated = generateRoutine({
      profile: req.profile,
      recentMetrics,
      activeMeds,
      inputs: req.body,
    });

    // Archive any existing active plan so there's exactly one active at a time.
    await RoutinePlan.updateMany(
      { profile: req.profile._id, status: 'active' },
      { $set: { status: 'archived' } }
    );

    const plan = await RoutinePlan.create({
      profile: req.profile._id,
      user: req.user._id,
      status: 'active',
      ...generated,
    });

    res.status(201).json({ success: true, data: plan });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.archivePlan = async (req, res) => {
  try {
    const plan = await RoutinePlan.findOne({
      _id: req.params.id,
      profile: req.profile._id,
    });
    if (!plan)
      return res.status(404).json({ success: false, message: 'Plan not found' });
    plan.status = 'archived';
    await plan.save();
    res.json({ success: true, data: plan });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// --- Daily check-in endpoints ---

// Ensure today's checkin exists and return it. If it doesn't, derive items
// from the active plan and create.
exports.getTodayCheckin = async (req, res) => {
  try {
    const today = startOfDay();
    let checkin = await RoutineCheckin.findOne({
      profile: req.profile._id,
      date: today,
    });

    if (!checkin) {
      const plan = await RoutinePlan.findOne({
        profile: req.profile._id,
        status: 'active',
      });
      if (!plan) {
        return res.json({
          success: true,
          data: null,
          message: 'No active routine plan',
        });
      }
      checkin = await RoutineCheckin.create({
        profile: req.profile._id,
        user: req.user._id,
        plan: plan._id,
        date: today,
        items: buildTodayItemsFromPlan(plan),
      });
    }

    res.json({ success: true, data: checkin });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateCheckinItem = async (req, res) => {
  try {
    const checkin = await RoutineCheckin.findOne({
      _id: req.params.id,
      profile: req.profile._id,
    });
    if (!checkin)
      return res
        .status(404)
        .json({ success: false, message: 'Check-in not found' });

    const { itemKey, completed, actualValue, notes } = req.body;
    const item = checkin.items.find((i) => i.key === itemKey);
    if (!item) {
      return res
        .status(404)
        .json({ success: false, message: 'Item not found' });
    }
    if (completed !== undefined) item.completed = !!completed;
    if (actualValue !== undefined) item.actualValue = Number(actualValue);
    if (notes !== undefined) item.notes = notes;

    // If item is quantitative and actual >= target, auto-mark completed
    if (
      item.targetValue &&
      item.actualValue &&
      item.actualValue >= item.targetValue
    ) {
      item.completed = true;
    }

    await checkin.save();
    res.json({ success: true, data: checkin });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getCheckinHistory = async (req, res) => {
  try {
    const days = Number(req.query.days || 30);
    const since = new Date();
    since.setDate(since.getDate() - days);
    const history = await RoutineCheckin.find({
      profile: req.profile._id,
      date: { $gte: since },
    })
      .sort({ date: 1 })
      .select('date completedRatio items');
    res.json({ success: true, count: history.length, data: history });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
