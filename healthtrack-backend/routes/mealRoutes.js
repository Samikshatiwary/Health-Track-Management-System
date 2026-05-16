const express = require('express');
const router = express.Router();
const {
  searchFoods,
  logMeal,
  listMeals,
  deleteMeal,
  todaySummary,
} = require('../controllers/mealController');
const { protect } = require('../middleware/auth');
const resolveProfile = require('../middleware/resolveProfile');

router.get('/foods/search', protect, searchFoods);
router.get('/today', protect, resolveProfile(), todaySummary);
router.post('/', protect, resolveProfile(true), logMeal);
router.get('/', protect, resolveProfile(), listMeals);
router.delete('/:id', protect, resolveProfile(true), deleteMeal);

module.exports = router;
