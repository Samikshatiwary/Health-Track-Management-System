import React, { useEffect, useMemo, useState } from 'react';
import {
  FiCheck,
  FiCheckCircle,
  FiTarget,
  FiZap,
  FiAlertCircle,
  FiRefreshCw,
  FiCalendar,
  FiClock,
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import {
  getActivePlan,
  generatePlan,
  getTodayCheckin,
  updateCheckinItem,
} from '@/api/routine.api';
import { useProfileStore } from '@/store';

const GOALS = [
  { value: 'lose-weight', label: 'Lose weight' },
  { value: 'maintain-weight', label: 'Maintain weight' },
  { value: 'gain-weight', label: 'Gain weight / muscle' },
  { value: 'control-diabetes', label: 'Control diabetes' },
  { value: 'lower-bp', label: 'Lower blood pressure' },
  { value: 'lower-cholesterol', label: 'Lower cholesterol' },
  { value: 'improve-sleep', label: 'Improve sleep' },
  { value: 'general-fitness', label: 'General fitness' },
  { value: 'recover-illness', label: 'Recover from illness' },
];

const ACTIVITY_LEVELS = [
  { value: 'sedentary', label: 'Sedentary — desk job, almost no exercise' },
  { value: 'light', label: 'Light — exercise 1-3 days/week' },
  { value: 'moderate', label: 'Moderate — exercise 3-5 days/week' },
  { value: 'active', label: 'Active — exercise 6-7 days/week' },
  { value: 'very-active', label: 'Very active — daily intense / physical job' },
];

const DIETS = [
  { value: 'veg', label: 'Vegetarian' },
  { value: 'non-veg', label: 'Non-vegetarian' },
  { value: 'eggetarian', label: 'Eggetarian' },
  { value: 'vegan', label: 'Vegan' },
];

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const KIND_ICON = {
  meal: '🍽️',
  workout: '🏃',
  water: '💧',
  sleep: '😴',
  medication: '💊',
  'glucose-check': '🩸',
  'foot-check': '🦶',
  other: '•',
};

// --- Onboarding form ---

const RoutineSetup = ({ onGenerate, busy }) => {
  const [selectedGoals, setSelectedGoals] = useState(['general-fitness']);
  const [activityLevel, setActivityLevel] = useState('moderate');
  const [dietaryPreference, setDietaryPreference] = useState('veg');

  const toggleGoal = (g) =>
    setSelectedGoals((prev) =>
      prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]
    );

  const submit = (e) => {
    e.preventDefault();
    if (!selectedGoals.length) {
      toast.error('Pick at least one goal');
      return;
    }
    onGenerate({
      goals: selectedGoals,
      activityLevel,
      dietaryPreference,
    });
  };

  return (
    <form onSubmit={submit} className="card max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="font-heading text-xl font-bold text-gray-900">
          Build your routine
        </h2>
        <p className="text-sm text-gray-600 mt-1">
          Three quick questions — we'll generate a personalized weekly plan
          using your profile data, recent metrics, and active medicines.
        </p>
      </div>

      <div>
        <label className="label">Goals (pick one or more)</label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {GOALS.map((g) => (
            <button
              type="button"
              key={g.value}
              onClick={() => toggleGoal(g.value)}
              className={`text-xs px-3 py-2 rounded-lg border text-left transition-colors ${
                selectedGoals.includes(g.value)
                  ? 'bg-primary-50 border-primary-500 text-primary-700 font-medium'
                  : 'border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="label">Activity level</label>
        <select
          className="input"
          value={activityLevel}
          onChange={(e) => setActivityLevel(e.target.value)}
        >
          {ACTIVITY_LEVELS.map((a) => (
            <option key={a.value} value={a.value}>
              {a.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="label">Diet</label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {DIETS.map((d) => (
            <button
              type="button"
              key={d.value}
              onClick={() => setDietaryPreference(d.value)}
              className={`text-sm px-3 py-2 rounded-lg border transition-colors ${
                dietaryPreference === d.value
                  ? 'bg-primary-50 border-primary-500 text-primary-700 font-medium'
                  : 'border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={busy}
        className="btn btn-primary w-full"
      >
        {busy ? 'Generating…' : 'Generate my plan'}
      </button>
    </form>
  );
};

// --- Today's checklist ---

const TodayChecklist = ({ checkin, onToggle, onActualChange }) => {
  if (!checkin) return null;
  const items = checkin.items || [];
  const done = items.filter((i) => i.completed).length;
  const pct = items.length ? Math.round((done / items.length) * 100) : 0;

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 className="font-heading font-semibold text-gray-900">Today</h2>
          <p className="text-xs text-gray-500">
            {done}/{items.length} done · {pct}%
          </p>
        </div>
        <div className="w-32 h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-2 bg-success-500 transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <div className="divide-y divide-gray-100">
        {items.map((item) => {
          const hasQuantity = !!item.targetValue;
          return (
            <div key={item.key} className="py-2 flex items-center gap-3">
              <button
                onClick={() => onToggle(item.key, !item.completed)}
                className={`w-6 h-6 rounded-full border-2 shrink-0 flex items-center justify-center transition-colors ${
                  item.completed
                    ? 'bg-success-500 border-success-500 text-white'
                    : 'border-gray-300 hover:border-success-400'
                }`}
              >
                {item.completed && <FiCheck className="w-3 h-3" />}
              </button>

              <div className="flex-1 min-w-0">
                <p
                  className={`text-sm font-medium truncate ${
                    item.completed ? 'text-gray-400 line-through' : 'text-gray-900'
                  }`}
                >
                  {item.label}
                </p>
                <p className="text-xs text-gray-500 truncate">{item.target}</p>
              </div>

              {hasQuantity && (
                <input
                  type="number"
                  min="0"
                  className="input w-24 py-1 text-sm"
                  placeholder="actual"
                  value={item.actualValue || ''}
                  onChange={(e) => onActualChange(item.key, e.target.value)}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// --- Weekly schedule ---

const WeeklySchedule = ({ plan }) => {
  const [activeDay, setActiveDay] = useState(new Date().getDay());
  const today = plan.schedule.find((d) => d.dayOfWeek === activeDay);

  return (
    <div className="card">
      <h2 className="font-heading font-semibold mb-3">Weekly schedule</h2>

      <div className="flex gap-1 overflow-x-auto pb-2 mb-3">
        {DAY_LABELS.map((label, dow) => (
          <button
            key={dow}
            onClick={() => setActiveDay(dow)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors shrink-0 ${
              activeDay === dow
                ? 'bg-primary-50 border-primary-500 text-primary-700 font-medium'
                : 'border-gray-200 text-gray-700 hover:bg-gray-50'
            }`}
          >
            {label}
            {dow === new Date().getDay() ? ' · today' : ''}
          </button>
        ))}
      </div>

      {today ? (
        <>
          <p className="text-sm font-medium text-gray-700 mb-3">{today.label}</p>
          <div className="space-y-2">
            {today.blocks.map((b, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 px-3 py-2 rounded-lg bg-gray-50"
              >
                <span className="text-lg">{KIND_ICON[b.kind] || '•'}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {b.label}
                  </p>
                  <p className="text-xs text-gray-500 truncate">{b.target}</p>
                </div>
                {b.timeOfDay && (
                  <span className="text-xs text-gray-400 flex items-center gap-1 shrink-0">
                    <FiClock className="w-3 h-3" />
                    {b.timeOfDay}
                  </span>
                )}
              </div>
            ))}
          </div>
        </>
      ) : (
        <p className="text-sm text-gray-500">No schedule for this day.</p>
      )}
    </div>
  );
};

// --- Main page ---

const Routine = () => {
  const { activeProfileId } = useProfileStore();
  const [plan, setPlan] = useState(null);
  const [checkin, setCheckin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [showSetup, setShowSetup] = useState(false);

  const refresh = async () => {
    setLoading(true);
    try {
      const p = await getActivePlan();
      setPlan(p.data);
      if (p.data) {
        const t = await getTodayCheckin();
        setCheckin(t.data);
      } else {
        setCheckin(null);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, [activeProfileId]);

  const handleGenerate = async (inputs) => {
    setGenerating(true);
    try {
      await generatePlan(inputs);
      toast.success('Your routine is ready');
      setShowSetup(false);
      await refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not generate plan');
    } finally {
      setGenerating(false);
    }
  };

  const handleToggle = async (itemKey, completed) => {
    if (!checkin) return;
    try {
      const response = await updateCheckinItem(checkin._id, {
        itemKey,
        completed,
      });
      setCheckin(response.data);
    } catch (err) {
      toast.error('Could not update');
    }
  };

  const handleActualChange = async (itemKey, actualValue) => {
    if (!checkin) return;
    // Optimistic update so the input feels snappy while typing
    setCheckin((prev) => ({
      ...prev,
      items: prev.items.map((i) =>
        i.key === itemKey ? { ...i, actualValue: Number(actualValue) || 0 } : i
      ),
    }));
    try {
      const response = await updateCheckinItem(checkin._id, {
        itemKey,
        actualValue: Number(actualValue) || 0,
      });
      setCheckin(response.data);
    } catch (err) {
      toast.error('Could not save value');
    }
  };

  if (loading) return <p className="text-sm text-gray-500">Loading…</p>;

  // No plan yet — or user explicitly wants to regenerate
  if (!plan || showSetup) {
    return (
      <div className="space-y-4">
        {plan && (
          <button
            onClick={() => setShowSetup(false)}
            className="text-sm text-primary-600 hover:underline"
          >
            ← Back to my routine
          </button>
        )}
        <RoutineSetup onGenerate={handleGenerate} busy={generating} />
      </div>
    );
  }

  const t = plan.targets || {};
  const conditions = plan.generatedFrom?.conditions || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-heading font-bold text-gray-900">
            My routine
          </h1>
          <p className="text-gray-600 mt-1 text-sm capitalize">
            {plan.goals.join(' · ').replace(/-/g, ' ')} ·{' '}
            {plan.activityLevel.replace('-', ' ')} · {plan.dietaryPreference}
            {conditions.length > 0 && (
              <span className="text-warning-700">
                {' · '}
                {conditions.join(', ')}
              </span>
            )}
          </p>
        </div>
        <button
          onClick={() => setShowSetup(true)}
          className="btn btn-outline"
        >
          <FiRefreshCw className="w-4 h-4 mr-1" /> Regenerate
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        <TargetCard label="Calories" value={t.calories} unit="kcal" />
        <TargetCard label="Protein" value={t.protein} unit="g" />
        <TargetCard label="Carbs" value={t.carbs} unit="g" />
        <TargetCard label="Fat" value={t.fat} unit="g" />
        <TargetCard label="Water" value={t.waterMl} unit="ml" />
        <TargetCard label="Sleep" value={t.sleepHours} unit="hr" />
        <TargetCard label="Steps" value={t.steps?.toLocaleString()} unit="" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <TodayChecklist
          checkin={checkin}
          onToggle={handleToggle}
          onActualChange={handleActualChange}
        />
        <WeeklySchedule plan={plan} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {plan.tips?.length > 0 && (
          <div className="card">
            <h2 className="font-heading font-semibold mb-3 flex items-center gap-2">
              <FiZap className="w-5 h-5 text-primary-500" /> Personalized tips
            </h2>
            <ul className="space-y-2">
              {plan.tips.map((tip, idx) => (
                <li
                  key={idx}
                  className="text-sm text-gray-700 flex items-start gap-2"
                >
                  <FiCheckCircle className="w-4 h-4 mt-0.5 text-success-500 shrink-0" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {plan.restrictions?.length > 0 && (
          <div className="card">
            <h2 className="font-heading font-semibold mb-3 flex items-center gap-2">
              <FiAlertCircle className="w-5 h-5 text-warning-500" /> Avoid /
              limit
            </h2>
            <ul className="space-y-2">
              {plan.restrictions.map((r, idx) => (
                <li
                  key={idx}
                  className="text-sm text-gray-700 flex items-start gap-2"
                >
                  <FiTarget className="w-4 h-4 mt-0.5 text-warning-600 shrink-0" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

const TargetCard = ({ label, value, unit }) => (
  <div className="card text-center py-3">
    <p className="text-xs uppercase tracking-wide text-gray-500">{label}</p>
    <p className="text-xl font-bold text-gray-900 mt-1">
      {value ?? '—'}
      {unit ? <span className="text-xs text-gray-500 ml-1">{unit}</span> : ''}
    </p>
  </div>
);

export default Routine;
