const FootCheck = require('../models/FootCheck');
const paginate = require('../utils/paginate');

const ITEM_KEYS = [
  'cuts',
  'blisters',
  'swelling',
  'colorChange',
  'numbness',
  'drySkin',
  'ulcers',
];

exports.logCheck = async (req, res) => {
  try {
    const items = {};
    for (const key of ITEM_KEYS) {
      const input = req.body.items?.[key] || {};
      items[key] = {
        status: input.status === 'concern' ? 'concern' : 'ok',
        notes: input.notes || undefined,
      };
    }
    const check = await FootCheck.create({
      profile: req.profile._id,
      user: req.user._id,
      checkedAt: req.body.checkedAt || new Date(),
      items,
      overallNotes: req.body.overallNotes,
    });
    res.status(201).json({ success: true, data: check });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.listChecks = async (req, res) => {
  try {
    const { startDate, endDate, page, limit } = req.query;
    const query = { profile: req.profile._id };
    if (startDate || endDate) {
      query.checkedAt = {};
      if (startDate) query.checkedAt.$gte = new Date(startDate);
      if (endDate) query.checkedAt.$lte = new Date(endDate);
    }
    const { items, pagination } = await paginate(FootCheck, query, {
      page,
      limit,
      sort: { checkedAt: -1 },
    });
    res.json({ success: true, count: items.length, pagination, data: items });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteCheck = async (req, res) => {
  try {
    const check = await FootCheck.findOne({
      _id: req.params.id,
      profile: req.profile._id,
    });
    if (!check)
      return res.status(404).json({ success: false, message: 'Not found' });
    await check.deleteOne();
    res.json({ success: true, message: 'Check deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Summary for the dashboard card: streak, last check, concern history,
// recommended next check time.
exports.summary = async (req, res) => {
  try {
    const since = new Date();
    since.setDate(since.getDate() - 30);

    const recent = await FootCheck.find({
      profile: req.profile._id,
      checkedAt: { $gte: since },
    })
      .sort({ checkedAt: -1 })
      .lean();

    const last = recent[0] || null;
    const daysSinceLast = last
      ? Math.floor(
          (Date.now() - new Date(last.checkedAt).getTime()) /
            (1000 * 60 * 60 * 24)
        )
      : null;

    // Calendar-day streak: walk backwards from today and require a check per day
    const checkedDays = new Set(
      recent.map((c) => new Date(c.checkedAt).toDateString())
    );
    let streak = 0;
    const cursor = new Date();
    while (checkedDays.has(cursor.toDateString())) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    }

    const concernsTotal = recent.reduce(
      (s, c) => s + (c.concernCount || 0),
      0
    );

    res.json({
      success: true,
      data: {
        last,
        daysSinceLast,
        streak,
        last30Count: recent.length,
        concernsLast30: concernsTotal,
        // Diabetic foot care guideline: daily inspection
        overdue: daysSinceLast === null || daysSinceLast >= 1,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
