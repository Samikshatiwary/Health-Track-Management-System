const MealEntry = require('../models/MealEntry');
const paginate = require('../utils/paginate');
const foods = require('../data/foods.json');

const foodIndex = new Map(foods.map((f) => [f.key, f]));

// Simple substring search on labels
exports.searchFoods = (req, res) => {
  const q = String(req.query.q || '').toLowerCase().trim();
  const limit = Math.min(Number(req.query.limit || 20), 50);
  if (!q) {
    return res.json({ success: true, data: foods.slice(0, limit) });
  }
  const results = foods
    .filter(
      (f) =>
        f.label.toLowerCase().includes(q) || f.key.toLowerCase().includes(q)
    )
    .slice(0, limit);
  res.json({ success: true, data: results });
};

exports.logMeal = async (req, res) => {
  try {
    const { mealType, takenAt, notes, items = [] } = req.body;

    // Normalize each item. If foodKey matches the catalog, source the
    // canonical values; otherwise trust the client (custom food).
    const normalized = items.map((it) => {
      const catalog = it.foodKey ? foodIndex.get(it.foodKey) : null;
      const servings = Number(it.servings) || 1;
      if (catalog) {
        return {
          foodKey: catalog.key,
          foodLabel: catalog.label,
          servingGrams: catalog.servingGrams * servings,
          carbsGrams: catalog.carbsGrams * servings,
          kcal: catalog.kcal * servings,
          protein: catalog.protein * servings,
          fat: catalog.fat * servings,
        };
      }
      return {
        foodKey: it.foodKey || 'custom',
        foodLabel: it.foodLabel || 'Custom item',
        servingGrams: Number(it.servingGrams || 0),
        carbsGrams: Number(it.carbsGrams || 0),
        kcal: Number(it.kcal || 0),
        protein: Number(it.protein || 0),
        fat: Number(it.fat || 0),
      };
    });

    const meal = await MealEntry.create({
      profile: req.profile._id,
      user: req.user._id,
      takenAt: takenAt || new Date(),
      mealType: mealType || 'snack',
      items: normalized,
      notes,
    });
    res.status(201).json({ success: true, data: meal });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.listMeals = async (req, res) => {
  try {
    const { startDate, endDate, mealType, page, limit } = req.query;
    const query = { profile: req.profile._id };
    if (mealType) query.mealType = mealType;
    if (startDate || endDate) {
      query.takenAt = {};
      if (startDate) query.takenAt.$gte = new Date(startDate);
      if (endDate) query.takenAt.$lte = new Date(endDate);
    }
    const { items, pagination } = await paginate(MealEntry, query, {
      page,
      limit,
      sort: { takenAt: -1 },
    });
    res.json({ success: true, count: items.length, pagination, data: items });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteMeal = async (req, res) => {
  try {
    const meal = await MealEntry.findOne({
      _id: req.params.id,
      profile: req.profile._id,
    });
    if (!meal)
      return res.status(404).json({ success: false, message: 'Not found' });
    await meal.deleteOne();
    res.json({ success: true, message: 'Meal deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.todaySummary = async (req, res) => {
  try {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setHours(23, 59, 59, 999);

    const meals = await MealEntry.find({
      profile: req.profile._id,
      takenAt: { $gte: start, $lte: end },
    })
      .sort({ takenAt: 1 })
      .lean();

    const totals = meals.reduce(
      (acc, m) => {
        acc.carbs += m.totalCarbs || 0;
        acc.kcal += m.totalKcal || 0;
        return acc;
      },
      { carbs: 0, kcal: 0 }
    );

    const byMealType = meals.reduce((acc, m) => {
      acc[m.mealType] = (acc[m.mealType] || 0) + (m.totalCarbs || 0);
      return acc;
    }, {});

    res.json({
      success: true,
      data: {
        count: meals.length,
        totalCarbs: Math.round(totals.carbs),
        totalKcal: Math.round(totals.kcal),
        byMealType,
        meals,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
