import React, { useEffect, useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';
import {
  FiPlus,
  FiTrash2,
  FiTruck,
  FiZap,
  FiShoppingBag,
  FiTrash,
  FiCoffee,
  FiX,
} from 'react-icons/fi';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import {
  getEcoCatalog,
  getEcoSummary,
  logEcoActivity,
  listEcoActivities,
  deleteEcoActivity,
} from '@/api/eco.api';
import { useProfileStore } from '@/store';
import Modal from '@/components/common/Modal';

const CATEGORY_META = {
  transport: { label: 'Transport', icon: FiTruck, color: '#0ea5e9' },
  food: { label: 'Food', icon: FiCoffee, color: '#22c55e' },
  energy: { label: 'Energy', icon: FiZap, color: '#f59e0b' },
  shopping: { label: 'Shopping', icon: FiShoppingBag, color: '#a855f7' },
  waste: { label: 'Waste', icon: FiTrash, color: '#6b7280' },
};

const todayStr = () => new Date().toISOString().slice(0, 10);

const EcoHealth = () => {
  const { activeProfileId } = useProfileStore();
  const [catalog, setCatalog] = useState([]);
  const [summary, setSummary] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    activityKey: '',
    quantity: '',
    date: todayStr(),
    notes: '',
  });

  const refresh = async () => {
    setLoading(true);
    try {
      const [sum, list] = await Promise.all([
        getEcoSummary(7),
        listEcoActivities({ limit: 30 }),
      ]);
      setSummary(sum.data);
      setRecent(list.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getEcoCatalog().then((r) => setCatalog(r.data || []));
  }, []);

  useEffect(() => {
    refresh();
  }, [activeProfileId]);

  const catalogByCategory = useMemo(() => {
    const map = new Map();
    for (const item of catalog) {
      if (!map.has(item.category)) map.set(item.category, []);
      map.get(item.category).push(item);
    }
    return Array.from(map.entries());
  }, [catalog]);

  const selectedFactor = useMemo(
    () => catalog.find((f) => f.key === form.activityKey),
    [catalog, form.activityKey]
  );

  const estimatedKg = useMemo(() => {
    const q = Number(form.quantity);
    if (!selectedFactor || !Number.isFinite(q)) return null;
    return Math.round(q * selectedFactor.factorKgPerUnit * 100) / 100;
  }, [selectedFactor, form.quantity]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.activityKey || !form.quantity) {
      toast.error('Pick an activity and quantity');
      return;
    }
    try {
      await logEcoActivity({
        activityKey: form.activityKey,
        quantity: Number(form.quantity),
        date: form.date,
        notes: form.notes,
      });
      toast.success(`Logged ${estimatedKg} kg CO₂e`);
      setModalOpen(false);
      setForm({ activityKey: '', quantity: '', date: todayStr(), notes: '' });
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not log');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this entry?')) return;
    await deleteEcoActivity(id);
    refresh();
  };

  if (loading && !summary) return <p className="text-gray-500 text-sm">Loading…</p>;

  const total = summary?.total ?? 0;
  const weekly = summary?.weeklyEquivalent ?? 0;
  const comparison = summary?.comparison || {};
  const benchmarks = summary?.benchmarks || {};

  const chartData = (summary?.series || []).map((d) => ({
    ...d,
    label: format(new Date(d.date), 'd MMM'),
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-heading font-bold text-gray-900">
            Carbon footprint
          </h1>
          <p className="text-gray-600 mt-1">
            Track the climate cost of your lifestyle alongside your health.
            Lower-carbon choices (less red meat, more walking/cycling) tend to
            be better for both you and the planet.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="btn btn-primary"
        >
          <FiPlus className="w-4 h-4 mr-1" /> Log activity
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card">
          <p className="text-xs uppercase tracking-wide text-gray-500">
            Last 7 days
          </p>
          <p className="text-3xl font-bold text-gray-900 mt-1">
            {total} <span className="text-sm text-gray-500">kg CO₂e</span>
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {summary?.count || 0} activities logged
          </p>
        </div>
        <div className="card">
          <p className="text-xs uppercase tracking-wide text-gray-500">
            Weekly pace
          </p>
          <p className="text-3xl font-bold text-gray-900 mt-1">
            {weekly} <span className="text-sm text-gray-500">kg CO₂e</span>
          </p>
          <p className="text-xs text-gray-500 mt-1">
            India avg {benchmarks.indiaWeekly} · Paris-aligned{' '}
            {benchmarks.parisAlignedWeekly}
          </p>
        </div>
        <div className="card">
          <p className="text-xs uppercase tracking-wide text-gray-500">
            Vs Paris target
          </p>
          <p
            className={`text-3xl font-bold mt-1 ${
              comparison.vsParis > 100 ? 'text-warning-700' : 'text-success-700'
            }`}
          >
            {comparison.vsParis ?? 0}%
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {comparison.vsParis > 100
              ? 'Above the 1.5°C-aligned threshold'
              : 'Within the 1.5°C-aligned threshold'}
          </p>
        </div>
      </div>

      <div className="card">
        <h2 className="font-heading font-semibold mb-3">Daily breakdown</h2>
        {chartData.length === 0 ? (
          <p className="text-sm text-gray-500 py-8 text-center">
            No data yet. Log a few activities to see the chart.
          </p>
        ) : (
          <div className="h-56">
            <ResponsiveContainer>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} unit=" kg" />
                <Tooltip
                  formatter={(v) => [`${v} kg CO₂e`, 'Emissions']}
                />
                <ReferenceLine
                  y={benchmarks.parisAlignedWeekly / 7}
                  stroke="#22c55e"
                  strokeDasharray="4 4"
                  label={{
                    value: 'Paris aligned/day',
                    fontSize: 10,
                    position: 'right',
                    fill: '#22c55e',
                  }}
                />
                <Bar dataKey="kg" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {summary?.byCategory && Object.keys(summary.byCategory).length > 0 && (
        <div className="card">
          <h2 className="font-heading font-semibold mb-3">By category</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {Object.entries(CATEGORY_META).map(([key, meta]) => {
              const kg = summary.byCategory[key] || 0;
              const Icon = meta.icon;
              return (
                <div key={key} className="bg-gray-50 rounded-lg p-3 text-center">
                  <Icon
                    className="w-5 h-5 mx-auto"
                    style={{ color: meta.color }}
                  />
                  <p className="text-xs text-gray-500 mt-1">{meta.label}</p>
                  <p className="text-lg font-bold text-gray-900">
                    {kg}{' '}
                    <span className="text-xs text-gray-500">kg</span>
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="card">
        <h2 className="font-heading font-semibold mb-3">Recent activities</h2>
        {recent.length === 0 ? (
          <p className="text-sm text-gray-500 py-6 text-center">No entries yet.</p>
        ) : (
          <div className="divide-y divide-gray-100">
            {recent.map((entry) => {
              const meta = CATEGORY_META[entry.category];
              const Icon = meta?.icon;
              return (
                <div
                  key={entry._id}
                  className="py-2 flex items-center gap-3"
                >
                  {Icon && (
                    <Icon
                      className="w-4 h-4 shrink-0"
                      style={{ color: meta.color }}
                    />
                  )}
                  <span className="text-sm flex-1 truncate">
                    {entry.label} · {entry.quantity} {entry.unit}
                  </span>
                  <span className="font-bold text-gray-900 w-24 text-right">
                    {entry.co2eKg} kg
                  </span>
                  <span className="text-xs text-gray-500 hidden md:block">
                    {format(new Date(entry.date), 'd MMM')}
                  </span>
                  <button
                    onClick={() => handleDelete(entry._id)}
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

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Log activity"
      >
        <form onSubmit={handleSave} className="space-y-3">
          <div>
            <label className="label">Activity</label>
            <select
              required
              className="input"
              value={form.activityKey}
              onChange={(e) =>
                setForm((p) => ({ ...p, activityKey: e.target.value }))
              }
            >
              <option value="">Select…</option>
              {catalogByCategory.map(([cat, items]) => (
                <optgroup key={cat} label={CATEGORY_META[cat]?.label || cat}>
                  {items.map((f) => (
                    <option key={f.key} value={f.key}>
                      {f.label} ({f.factorKgPerUnit} kg/{f.unit})
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">
                Quantity {selectedFactor ? `(${selectedFactor.unit})` : ''}
              </label>
              <input
                type="number"
                step="any"
                min="0"
                required
                className="input"
                value={form.quantity}
                onChange={(e) =>
                  setForm((p) => ({ ...p, quantity: e.target.value }))
                }
              />
            </div>
            <div>
              <label className="label">Date</label>
              <input
                type="date"
                className="input"
                value={form.date}
                onChange={(e) =>
                  setForm((p) => ({ ...p, date: e.target.value }))
                }
              />
            </div>
          </div>
          {estimatedKg !== null && (
            <div className="bg-primary-50 border border-primary-200 rounded-lg p-3 text-sm text-primary-900">
              Estimated: <strong>{estimatedKg} kg CO₂e</strong>
            </div>
          )}
          <div>
            <label className="label">Notes (optional)</label>
            <input
              type="text"
              className="input"
              value={form.notes}
              onChange={(e) =>
                setForm((p) => ({ ...p, notes: e.target.value }))
              }
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setModalOpen(false)}
            >
              <FiX className="w-4 h-4 mr-1" /> Cancel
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

export default EcoHealth;
