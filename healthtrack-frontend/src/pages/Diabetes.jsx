import React, { useEffect, useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  CartesianGrid,
  Tooltip,
  ReferenceArea,
  Cell,
} from 'recharts';
import {
  FiPlus,
  FiDroplet,
  FiActivity,
  FiSettings,
  FiTrendingUp,
  FiAlertTriangle,
  FiTrash2,
} from 'react-icons/fi';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import {
  getDiabetesSummary,
  getDiabetesSettings,
  updateDiabetesSettings,
  getGlucoseReadings,
  addGlucoseReading,
  deleteGlucoseReading,
  getInsulinDoses,
  addInsulinDose,
  deleteInsulinDose,
} from '@/api/diabetes.api';
import { useProfileStore } from '@/store';
import Modal from '@/components/common/Modal';
import FootCareCard from '@/components/diabetes/FootCareCard';
import CarbTrackerCard from '@/components/diabetes/CarbTrackerCard';

const MEAL_CONTEXTS = [
  { value: 'fasting', label: 'Fasting' },
  { value: 'before-breakfast', label: 'Pre-breakfast' },
  { value: 'after-breakfast', label: 'Post-breakfast' },
  { value: 'before-lunch', label: 'Pre-lunch' },
  { value: 'after-lunch', label: 'Post-lunch' },
  { value: 'before-dinner', label: 'Pre-dinner' },
  { value: 'after-dinner', label: 'Post-dinner' },
  { value: 'bedtime', label: 'Bedtime' },
  { value: 'random', label: 'Random' },
];

const INSULIN_TYPES = [
  { value: 'basal', label: 'Basal (long-acting)' },
  { value: 'bolus', label: 'Bolus (mealtime)' },
  { value: 'correction', label: 'Correction' },
  { value: 'mixed', label: 'Mixed' },
];

const INSULIN_MEAL_CONTEXTS = [
  'breakfast',
  'lunch',
  'dinner',
  'snack',
  'bedtime',
  'correction',
  'other',
];

const nowLocal = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

const flagForReading = (value, settings) => {
  if (!settings) return 'unknown';
  if (value < (settings.hypoThreshold ?? 70)) return 'hypo';
  if (value < (settings.targetLow ?? 80)) return 'low';
  if (value > (settings.targetHigh ?? 180)) return 'high';
  return 'normal';
};

const flagColor = (flag) =>
  ({
    hypo: '#dc2626',
    low: '#f59e0b',
    normal: '#22c55e',
    high: '#f59e0b',
    unknown: '#9ca3af',
  }[flag] || '#9ca3af');

const StatCard = ({ label, value, sub, tone = 'gray', icon: Icon }) => {
  const tones = {
    gray: 'text-gray-900',
    green: 'text-success-700',
    amber: 'text-warning-700',
    red: 'text-danger-700',
    blue: 'text-primary-700',
  };
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-1">
        <p className="text-xs uppercase tracking-wide text-gray-500">{label}</p>
        {Icon && <Icon className="w-4 h-4 text-gray-400" />}
      </div>
      <p className={`text-2xl font-bold ${tones[tone]}`}>
        {value === null || value === undefined ? '—' : value}
      </p>
      {sub && <p className="text-xs text-gray-500 mt-0.5">{sub}</p>}
    </div>
  );
};

const Diabetes = () => {
  const { activeProfileId } = useProfileStore();
  const [summary, setSummary] = useState(null);
  const [settings, setSettings] = useState(null);
  const [readings, setReadings] = useState([]);
  const [doses, setDoses] = useState([]);
  const [loading, setLoading] = useState(true);

  const [glucoseModalOpen, setGlucoseModalOpen] = useState(false);
  const [insulinModalOpen, setInsulinModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);

  const [glucoseForm, setGlucoseForm] = useState({
    value: '',
    mealContext: 'random',
    takenAt: nowLocal(),
    notes: '',
  });
  const [insulinForm, setInsulinForm] = useState({
    type: 'bolus',
    units: '',
    insulinName: '',
    mealContext: '',
    takenAt: nowLocal(),
    notes: '',
  });
  const [settingsForm, setSettingsForm] = useState({});

  const refresh = async () => {
    setLoading(true);
    try {
      const since = new Date();
      since.setDate(since.getDate() - 7);

      const [sum, set, glu, ins] = await Promise.all([
        getDiabetesSummary(7),
        getDiabetesSettings(),
        getGlucoseReadings({
          startDate: since.toISOString(),
          limit: 200,
        }),
        getInsulinDoses({ startDate: since.toISOString(), limit: 200 }),
      ]);
      setSummary(sum.data);
      setSettings(set.data);
      setReadings(glu.data || []);
      setDoses(ins.data || []);
    } catch (error) {
      toast.error('Failed to load diabetes data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, [activeProfileId]);

  useEffect(() => {
    if (settings) setSettingsForm(settings);
  }, [settingsModalOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  const enabled = settings?.enabled;

  const handleEnable = async () => {
    await updateDiabetesSettings({ enabled: true });
    toast.success('Diabetes module enabled for this profile');
    refresh();
  };

  const handleSaveGlucose = async (e) => {
    e.preventDefault();
    try {
      await addGlucoseReading({
        ...glucoseForm,
        value: parseFloat(glucoseForm.value),
        unit: settings?.glucoseUnit || 'mg/dL',
        takenAt: new Date(glucoseForm.takenAt).toISOString(),
      });
      toast.success('Glucose logged');
      setGlucoseModalOpen(false);
      setGlucoseForm({
        value: '',
        mealContext: 'random',
        takenAt: nowLocal(),
        notes: '',
      });
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save reading');
    }
  };

  const handleSaveInsulin = async (e) => {
    e.preventDefault();
    try {
      await addInsulinDose({
        ...insulinForm,
        units: parseFloat(insulinForm.units),
        takenAt: new Date(insulinForm.takenAt).toISOString(),
        mealContext: insulinForm.mealContext || undefined,
      });
      toast.success('Insulin logged');
      setInsulinModalOpen(false);
      setInsulinForm({
        type: 'bolus',
        units: '',
        insulinName: '',
        mealContext: '',
        takenAt: nowLocal(),
        notes: '',
      });
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save dose');
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await updateDiabetesSettings({
        enabled: settingsForm.enabled,
        glucoseUnit: settingsForm.glucoseUnit,
        targetLow: Number(settingsForm.targetLow),
        targetHigh: Number(settingsForm.targetHigh),
        hypoThreshold: Number(settingsForm.hypoThreshold),
        insulinEnabled: settingsForm.insulinEnabled,
      });
      toast.success('Settings updated');
      setSettingsModalOpen(false);
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save settings');
    }
  };

  const handleDeleteReading = async (id) => {
    if (!window.confirm('Delete this reading?')) return;
    await deleteGlucoseReading(id);
    refresh();
  };

  const handleDeleteDose = async (id) => {
    if (!window.confirm('Delete this dose?')) return;
    await deleteInsulinDose(id);
    refresh();
  };

  // Prepare scatter chart data — readings as points with X = hours since start
  const chartData = useMemo(() => {
    return readings
      .map((r) => ({
        ...r,
        time: new Date(r.takenAt).getTime(),
        hour: format(new Date(r.takenAt), 'd MMM HH:mm'),
        flag: flagForReading(r.value, settings),
      }))
      .sort((a, b) => a.time - b.time);
  }, [readings, settings]);

  const combinedLog = useMemo(() => {
    const entries = [
      ...readings.map((r) => ({
        kind: 'glucose',
        _id: r._id,
        takenAt: r.takenAt,
        value: r.value,
        unit: r.unit,
        meta: r.mealContext,
        notes: r.notes,
        flag: flagForReading(r.value, settings),
      })),
      ...doses.map((d) => ({
        kind: 'insulin',
        _id: d._id,
        takenAt: d.takenAt,
        value: d.units,
        unit: 'U',
        meta: `${d.type}${d.mealContext ? ` · ${d.mealContext}` : ''}`,
        notes: d.notes,
        flag: 'normal',
      })),
    ];
    entries.sort((a, b) => new Date(b.takenAt) - new Date(a.takenAt));
    return entries.slice(0, 50);
  }, [readings, doses, settings]);

  if (loading && !summary) {
    return <p className="text-gray-500 text-sm">Loading…</p>;
  }

  if (!enabled) {
    return (
      <div className="card max-w-xl mx-auto text-center py-12">
        <FiDroplet className="w-10 h-10 mx-auto text-primary-500 mb-3" />
        <h2 className="font-heading text-2xl font-bold text-gray-900 mb-2">
          Diabetes module
        </h2>
        <p className="text-gray-600 mb-6">
          A focused workspace for tracking glucose, insulin, and time-in-range —
          designed for daily diabetes management. Enable it for this profile to
          get started.
        </p>
        <button onClick={handleEnable} className="btn btn-primary">
          Enable for {' '}
          {useProfileStore
            .getState()
            .ownedProfiles.concat(useProfileStore.getState().sharedInProfiles)
            .find((p) => p._id === activeProfileId)?.name || 'this profile'}
        </button>
      </div>
    );
  }

  const g = summary?.glucose || {};
  const i = summary?.insulin || {};
  const s = summary?.settings || {};

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-heading font-bold text-gray-900">
            Diabetes
          </h1>
          <p className="text-gray-600 mt-1">
            7-day overview · target {s.targetLow}–{s.targetHigh} {s.glucoseUnit}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setSettingsModalOpen(true)}
            className="btn btn-outline"
            aria-label="Settings"
          >
            <FiSettings className="w-4 h-4" />
          </button>
          {settings.insulinEnabled && (
            <button
              onClick={() => setInsulinModalOpen(true)}
              className="btn btn-outline"
            >
              <FiActivity className="w-4 h-4 mr-1" /> Log insulin
            </button>
          )}
          <button
            onClick={() => setGlucoseModalOpen(true)}
            className="btn btn-primary"
          >
            <FiPlus className="w-4 h-4 mr-1" /> Log glucose
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard
          label="Average"
          value={g.average ? `${g.average} ${s.glucoseUnit}` : '—'}
          sub={`${g.count || 0} readings`}
          icon={FiTrendingUp}
        />
        <StatCard
          label="Time in range"
          value={g.timeInRange !== null ? `${g.timeInRange}%` : '—'}
          sub={`Target ${s.targetLow}–${s.targetHigh}`}
          tone={
            g.timeInRange === null
              ? 'gray'
              : g.timeInRange >= 70
              ? 'green'
              : g.timeInRange >= 50
              ? 'amber'
              : 'red'
          }
        />
        <StatCard
          label="Estimated A1c"
          value={g.eA1c ? `${g.eA1c}%` : '—'}
          sub="from 7-day avg"
          tone={
            !g.eA1c ? 'gray' : g.eA1c < 5.7 ? 'green' : g.eA1c < 6.5 ? 'amber' : 'red'
          }
        />
        <StatCard
          label="Hypo events"
          value={g.hypoEvents ?? 0}
          sub={`< ${s.hypoThreshold} ${s.glucoseUnit}`}
          tone={g.hypoEvents > 0 ? 'red' : 'gray'}
          icon={g.hypoEvents > 0 ? FiAlertTriangle : null}
        />
        <StatCard
          label="Hyper events"
          value={g.hyperEvents ?? 0}
          sub={`> ${s.targetHigh} ${s.glucoseUnit}`}
          tone={g.hyperEvents > 0 ? 'amber' : 'gray'}
        />
        <StatCard
          label={settings.insulinEnabled ? 'Insulin (7d)' : 'Min / Max'}
          value={
            settings.insulinEnabled
              ? `${i.totalUnits || 0} U`
              : g.min !== null
              ? `${g.min} / ${g.max}`
              : '—'
          }
          sub={
            settings.insulinEnabled
              ? `B ${i.basalUnits || 0} · M ${i.bolusUnits || 0}`
              : s.glucoseUnit
          }
          tone="blue"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <CarbTrackerCard />
        <FootCareCard />
      </div>

      <div className="card">
        <h2 className="font-heading font-semibold mb-3">7-day glucose</h2>
        {chartData.length === 0 ? (
          <p className="text-sm text-gray-500 py-8 text-center">
            No readings yet. Log your first glucose value to start the trend.
          </p>
        ) : (
          <div className="h-64">
            <ResponsiveContainer>
              <ScatterChart margin={{ top: 10, right: 10, bottom: 10, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis
                  dataKey="time"
                  type="number"
                  scale="time"
                  domain={['dataMin', 'dataMax']}
                  tickFormatter={(t) => format(new Date(t), 'd MMM')}
                  tick={{ fontSize: 11 }}
                />
                <YAxis
                  dataKey="value"
                  domain={['dataMin - 20', 'dataMax + 20']}
                  tick={{ fontSize: 11 }}
                  unit={` ${s.glucoseUnit}`}
                />
                <ZAxis range={[60, 60]} />
                <Tooltip
                  cursor={{ stroke: '#e5e7eb' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const r = payload[0].payload;
                    return (
                      <div className="bg-white shadow-lg border border-gray-100 rounded-lg p-2 text-xs">
                        <p className="font-semibold">
                          {r.value} {s.glucoseUnit}
                        </p>
                        <p className="text-gray-500">{r.hour}</p>
                        <p className="text-gray-500 capitalize">
                          {r.mealContext}
                        </p>
                      </div>
                    );
                  }}
                />
                <ReferenceArea
                  y1={s.targetLow}
                  y2={s.targetHigh}
                  fill="#22c55e"
                  fillOpacity={0.08}
                />
                <Scatter data={chartData}>
                  {chartData.map((entry, idx) => (
                    <Cell key={idx} fill={flagColor(entry.flag)} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        )}
        <div className="flex items-center gap-4 mt-3 text-xs text-gray-500 flex-wrap">
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-success-500" /> In range
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-warning-500" /> Out of range
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-danger-500" /> Hypoglycemia
          </span>
        </div>
      </div>

      <div className="card">
        <h2 className="font-heading font-semibold mb-3">Recent log</h2>
        {combinedLog.length === 0 ? (
          <p className="text-sm text-gray-500 py-6 text-center">
            No entries yet.
          </p>
        ) : (
          <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
            {combinedLog.map((entry) => {
              const tone = {
                hypo: 'text-danger-700',
                low: 'text-warning-700',
                normal: 'text-gray-900',
                high: 'text-warning-700',
              }[entry.flag];
              return (
                <div
                  key={`${entry.kind}-${entry._id}`}
                  className="flex items-center gap-3 py-2"
                >
                  <span
                    className={`text-xs font-bold uppercase w-16 ${
                      entry.kind === 'glucose'
                        ? 'text-primary-600'
                        : 'text-secondary-600'
                    }`}
                  >
                    {entry.kind === 'glucose' ? 'Glucose' : 'Insulin'}
                  </span>
                  <span className={`font-bold w-20 ${tone}`}>
                    {entry.value} {entry.unit}
                  </span>
                  <span className="flex-1 text-sm text-gray-600 capitalize truncate">
                    {entry.meta}
                  </span>
                  <span className="text-xs text-gray-500 hidden md:block">
                    {format(new Date(entry.takenAt), 'd MMM HH:mm')}
                  </span>
                  <button
                    onClick={() =>
                      entry.kind === 'glucose'
                        ? handleDeleteReading(entry._id)
                        : handleDeleteDose(entry._id)
                    }
                    className="text-gray-400 hover:text-danger-600"
                  >
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Glucose log modal */}
      <Modal
        isOpen={glucoseModalOpen}
        onClose={() => setGlucoseModalOpen(false)}
        title="Log glucose"
      >
        <form onSubmit={handleSaveGlucose} className="space-y-4">
          <div className="text-center">
            <input
              type="number"
              step="any"
              autoFocus
              required
              className="text-5xl font-bold text-center border-b-2 border-gray-200 focus:border-primary-500 outline-none w-32 py-2"
              value={glucoseForm.value}
              onChange={(e) =>
                setGlucoseForm((p) => ({ ...p, value: e.target.value }))
              }
              placeholder="—"
            />
            <p className="text-sm text-gray-500 mt-1">
              {settings?.glucoseUnit || 'mg/dL'}
            </p>
          </div>

          <div>
            <label className="label">Context</label>
            <div className="grid grid-cols-3 gap-2">
              {MEAL_CONTEXTS.map((c) => (
                <button
                  type="button"
                  key={c.value}
                  onClick={() =>
                    setGlucoseForm((p) => ({ ...p, mealContext: c.value }))
                  }
                  className={`text-xs px-2 py-2 rounded-lg border transition-colors ${
                    glucoseForm.mealContext === c.value
                      ? 'bg-primary-50 border-primary-500 text-primary-700 font-medium'
                      : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label">Time</label>
            <input
              type="datetime-local"
              className="input"
              value={glucoseForm.takenAt}
              onChange={(e) =>
                setGlucoseForm((p) => ({ ...p, takenAt: e.target.value }))
              }
            />
          </div>

          <div>
            <label className="label">Notes (optional)</label>
            <input
              type="text"
              className="input"
              value={glucoseForm.notes}
              onChange={(e) =>
                setGlucoseForm((p) => ({ ...p, notes: e.target.value }))
              }
              placeholder="e.g., after walk, missed lunch"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setGlucoseModalOpen(false)}
              className="btn btn-outline"
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save
            </button>
          </div>
        </form>
      </Modal>

      {/* Insulin log modal */}
      <Modal
        isOpen={insulinModalOpen}
        onClose={() => setInsulinModalOpen(false)}
        title="Log insulin"
      >
        <form onSubmit={handleSaveInsulin} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Type</label>
              <select
                className="input"
                value={insulinForm.type}
                onChange={(e) =>
                  setInsulinForm((p) => ({ ...p, type: e.target.value }))
                }
              >
                {INSULIN_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Units</label>
              <input
                type="number"
                step="0.5"
                required
                className="input"
                value={insulinForm.units}
                onChange={(e) =>
                  setInsulinForm((p) => ({ ...p, units: e.target.value }))
                }
              />
            </div>
          </div>

          <div>
            <label className="label">Insulin name (optional)</label>
            <input
              type="text"
              className="input"
              value={insulinForm.insulinName}
              onChange={(e) =>
                setInsulinForm((p) => ({ ...p, insulinName: e.target.value }))
              }
              placeholder="e.g., Lantus, NovoRapid, Humalog"
            />
          </div>

          <div>
            <label className="label">Context (optional)</label>
            <select
              className="input"
              value={insulinForm.mealContext}
              onChange={(e) =>
                setInsulinForm((p) => ({ ...p, mealContext: e.target.value }))
              }
            >
              <option value="">—</option>
              {INSULIN_MEAL_CONTEXTS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Time</label>
            <input
              type="datetime-local"
              className="input"
              value={insulinForm.takenAt}
              onChange={(e) =>
                setInsulinForm((p) => ({ ...p, takenAt: e.target.value }))
              }
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setInsulinModalOpen(false)}
              className="btn btn-outline"
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save
            </button>
          </div>
        </form>
      </Modal>

      {/* Settings modal */}
      <Modal
        isOpen={settingsModalOpen}
        onClose={() => setSettingsModalOpen(false)}
        title="Diabetes settings"
      >
        <form onSubmit={handleSaveSettings} className="space-y-4">
          <div>
            <label className="label">Glucose unit</label>
            <select
              className="input"
              value={settingsForm.glucoseUnit || 'mg/dL'}
              onChange={(e) =>
                setSettingsForm((p) => ({ ...p, glucoseUnit: e.target.value }))
              }
            >
              <option value="mg/dL">mg/dL (US, India)</option>
              <option value="mmol/L">mmol/L (UK, Canada, Australia)</option>
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label">Hypo threshold</label>
              <input
                type="number"
                className="input"
                value={settingsForm.hypoThreshold ?? 70}
                onChange={(e) =>
                  setSettingsForm((p) => ({
                    ...p,
                    hypoThreshold: e.target.value,
                  }))
                }
              />
            </div>
            <div>
              <label className="label">Target low</label>
              <input
                type="number"
                className="input"
                value={settingsForm.targetLow ?? 80}
                onChange={(e) =>
                  setSettingsForm((p) => ({ ...p, targetLow: e.target.value }))
                }
              />
            </div>
            <div>
              <label className="label">Target high</label>
              <input
                type="number"
                className="input"
                value={settingsForm.targetHigh ?? 180}
                onChange={(e) =>
                  setSettingsForm((p) => ({
                    ...p,
                    targetHigh: e.target.value,
                  }))
                }
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={settingsForm.insulinEnabled || false}
              onChange={(e) =>
                setSettingsForm((p) => ({
                  ...p,
                  insulinEnabled: e.target.checked,
                }))
              }
            />
            I take insulin (show insulin tracking)
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={settingsForm.enabled !== false}
              onChange={(e) =>
                setSettingsForm((p) => ({ ...p, enabled: e.target.checked }))
              }
            />
            Diabetes module enabled for this profile
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSettingsModalOpen(false)}
              className="btn btn-outline"
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Diabetes;
