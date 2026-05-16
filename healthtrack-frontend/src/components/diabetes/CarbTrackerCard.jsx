import React, { useEffect, useRef, useState } from 'react';
import { FiPlus, FiSearch, FiTrash2, FiX } from 'react-icons/fi';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import Modal from '@/components/common/Modal';
import {
  getTodayMeals,
  logMeal,
  searchFoods,
  deleteMeal,
} from '@/api/meals.api';

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'];

const nowLocal = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

const CarbTrackerCard = () => {
  const [today, setToday] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [mealType, setMealType] = useState('snack');
  const [takenAt, setTakenAt] = useState(nowLocal());
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState([]); // { food, servings }
  const [saving, setSaving] = useState(false);
  const searchTimer = useRef(null);

  const refresh = () => getTodayMeals().then((r) => setToday(r.data));

  useEffect(() => {
    refresh();
  }, []);

  // Debounced food search
  useEffect(() => {
    if (!modalOpen) return;
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(async () => {
      try {
        const r = await searchFoods(query, 30);
        setResults(r.data || []);
      } catch {
        setResults([]);
      }
    }, 200);
    return () => clearTimeout(searchTimer.current);
  }, [query, modalOpen]);

  const addFood = (food) => {
    setSelected((prev) => {
      const existing = prev.find((it) => it.food.key === food.key);
      if (existing) {
        return prev.map((it) =>
          it.food.key === food.key
            ? { ...it, servings: it.servings + 1 }
            : it
        );
      }
      return [...prev, { food, servings: 1 }];
    });
  };

  const updateServings = (key, servings) =>
    setSelected((prev) =>
      prev.map((it) => (it.food.key === key ? { ...it, servings } : it))
    );

  const removeSelection = (key) =>
    setSelected((prev) => prev.filter((it) => it.food.key !== key));

  const totalCarbs = selected.reduce(
    (s, it) => s + it.food.carbsGrams * it.servings,
    0
  );
  const totalKcal = selected.reduce(
    (s, it) => s + it.food.kcal * it.servings,
    0
  );

  const handleSave = async (e) => {
    e.preventDefault();
    if (!selected.length) {
      toast.error('Add at least one food');
      return;
    }
    setSaving(true);
    try {
      await logMeal({
        mealType,
        takenAt: new Date(takenAt).toISOString(),
        items: selected.map((it) => ({
          foodKey: it.food.key,
          servings: it.servings,
        })),
      });
      toast.success('Meal logged');
      setModalOpen(false);
      setSelected([]);
      setQuery('');
      setMealType('snack');
      setTakenAt(nowLocal());
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save meal');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMeal = async (id) => {
    if (!window.confirm('Delete this meal?')) return;
    await deleteMeal(id);
    refresh();
  };

  return (
    <div className="card">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h2 className="font-heading font-semibold">Carbs today</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Carb counting is the foundation of diabetic meal planning — log meals
            to see patterns vs glucose.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="btn btn-primary btn-sm"
        >
          <FiPlus className="w-4 h-4 mr-1" /> Log meal
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-3">
        <div className="bg-gray-50 rounded-lg p-3 text-center">
          <p className="text-xs text-gray-500 uppercase tracking-wide">
            Total carbs
          </p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {today?.totalCarbs ?? 0}
            <span className="text-sm text-gray-500 ml-1">g</span>
          </p>
        </div>
        <div className="bg-gray-50 rounded-lg p-3 text-center">
          <p className="text-xs text-gray-500 uppercase tracking-wide">
            Calories
          </p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {today?.totalKcal ?? 0}
            <span className="text-sm text-gray-500 ml-1">kcal</span>
          </p>
        </div>
      </div>

      {today?.meals?.length > 0 && (
        <div className="divide-y divide-gray-100 max-h-48 overflow-y-auto">
          {today.meals.map((m) => (
            <div key={m._id} className="py-2 flex items-center gap-3 text-sm">
              <span className="text-xs uppercase tracking-wide text-secondary-600 w-20">
                {m.mealType}
              </span>
              <span className="flex-1 truncate text-gray-700">
                {m.items.map((i) => i.foodLabel.split('(')[0].trim()).join(', ')}
              </span>
              <span className="font-semibold text-gray-900">
                {Math.round(m.totalCarbs)} g
              </span>
              <span className="text-xs text-gray-500 hidden md:block">
                {format(new Date(m.takenAt), 'HH:mm')}
              </span>
              <button
                onClick={() => handleDeleteMeal(m._id)}
                className="text-gray-400 hover:text-danger-600"
              >
                <FiTrash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Log meal"
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Meal</label>
              <div className="flex gap-1">
                {MEAL_TYPES.map((t) => (
                  <button
                    type="button"
                    key={t}
                    onClick={() => setMealType(t)}
                    className={`text-xs px-3 py-1.5 rounded-full border capitalize transition-colors ${
                      mealType === t
                        ? 'bg-primary-50 border-primary-500 text-primary-700 font-medium'
                        : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label">Time</label>
              <input
                type="datetime-local"
                className="input"
                value={takenAt}
                onChange={(e) => setTakenAt(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="label">Search foods</label>
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                className="input pl-9"
                placeholder="Roti, dal, rice, paneer, banana…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-gray-200 rounded-lg max-h-64 overflow-y-auto">
              <p className="px-3 py-2 text-xs uppercase tracking-wide text-gray-500 border-b border-gray-100">
                Foods · click to add
              </p>
              {results.map((food) => (
                <button
                  type="button"
                  key={food.key}
                  onClick={() => addFood(food)}
                  className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50 border-b border-gray-50 flex items-center justify-between gap-2"
                >
                  <span className="truncate">{food.label}</span>
                  <span className="text-xs text-gray-500 shrink-0">
                    {food.carbsGrams}g carbs
                  </span>
                </button>
              ))}
              {!results.length && (
                <p className="text-xs text-gray-400 px-3 py-3">No matches.</p>
              )}
            </div>

            <div className="border border-gray-200 rounded-lg max-h-64 overflow-y-auto">
              <p className="px-3 py-2 text-xs uppercase tracking-wide text-gray-500 border-b border-gray-100">
                Your meal
              </p>
              {selected.length === 0 ? (
                <p className="text-xs text-gray-400 px-3 py-3">
                  Add foods from the left.
                </p>
              ) : (
                selected.map((it) => (
                  <div
                    key={it.food.key}
                    className="px-3 py-2 border-b border-gray-50 flex items-center gap-2"
                  >
                    <span className="text-sm flex-1 truncate">
                      {it.food.label}
                    </span>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      className="w-16 input py-1 text-sm"
                      value={it.servings}
                      onChange={(e) =>
                        updateServings(
                          it.food.key,
                          Math.max(0, Number(e.target.value))
                        )
                      }
                    />
                    <span className="text-xs text-gray-500 w-16 text-right">
                      {Math.round(it.food.carbsGrams * it.servings)}g
                    </span>
                    <button
                      type="button"
                      onClick={() => removeSelection(it.food.key)}
                      className="text-gray-400 hover:text-danger-600"
                    >
                      <FiX className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="flex items-center justify-between bg-primary-50 border border-primary-200 rounded-lg p-3">
            <span className="text-sm text-primary-900">
              <strong>{Math.round(totalCarbs)} g carbs</strong> ·{' '}
              {Math.round(totalKcal)} kcal
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="btn btn-outline"
                disabled={saving}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving || !selected.length}
              >
                {saving ? 'Saving…' : 'Save meal'}
              </button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default CarbTrackerCard;
