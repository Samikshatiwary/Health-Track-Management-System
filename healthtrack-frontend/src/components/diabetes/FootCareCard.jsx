import React, { useEffect, useState } from 'react';
import {
  FiCheckCircle,
  FiAlertTriangle,
  FiClock,
  FiPlus,
  FiX,
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import Modal from '@/components/common/Modal';
import {
  getFootCareSummary,
  logFootCheck,
} from '@/api/footCare.api';

const ITEMS = [
  { key: 'cuts', label: 'Cuts / scrapes' },
  { key: 'blisters', label: 'Blisters' },
  { key: 'swelling', label: 'Swelling' },
  { key: 'colorChange', label: 'Color change (red / blue / pale)' },
  { key: 'numbness', label: 'Numbness or tingling' },
  { key: 'drySkin', label: 'Dry / cracked skin' },
  { key: 'ulcers', label: 'Open sores / ulcers' },
];

const emptyItems = () =>
  Object.fromEntries(ITEMS.map((i) => [i.key, { status: 'ok', notes: '' }]));

const FootCareCard = () => {
  const [summary, setSummary] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [items, setItems] = useState(emptyItems());
  const [overallNotes, setOverallNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const refresh = () => getFootCareSummary().then((r) => setSummary(r.data));

  useEffect(() => {
    refresh();
  }, []);

  const setStatus = (key, status) =>
    setItems((prev) => ({ ...prev, [key]: { ...prev[key], status } }));
  const setNotes = (key, notes) =>
    setItems((prev) => ({ ...prev, [key]: { ...prev[key], notes } }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await logFootCheck({ items, overallNotes });
      toast.success('Foot check logged');
      setItems(emptyItems());
      setOverallNotes('');
      setModalOpen(false);
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save');
    } finally {
      setSaving(false);
    }
  };

  const concernCount = Object.values(items).filter(
    (i) => i.status === 'concern'
  ).length;

  const daysSinceLast = summary?.daysSinceLast;
  const overdue = summary?.overdue;
  const streak = summary?.streak || 0;
  const lastConcerns = summary?.last?.concernCount || 0;

  return (
    <div className="card">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h2 className="font-heading font-semibold flex items-center gap-2">
            Foot care
            {overdue ? (
              <span className="text-xs bg-warning-100 text-warning-800 px-2 py-0.5 rounded-full">
                Due
              </span>
            ) : (
              <span className="text-xs bg-success-100 text-success-800 px-2 py-0.5 rounded-full">
                Up to date
              </span>
            )}
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Daily inspection is the single most effective way to prevent
            diabetic foot complications.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="btn btn-primary btn-sm"
        >
          <FiPlus className="w-4 h-4 mr-1" /> Log check
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="bg-gray-50 rounded-lg p-2">
          <p className="text-xs text-gray-500 uppercase tracking-wide">
            Last check
          </p>
          <p className="text-lg font-bold text-gray-900 mt-1">
            {daysSinceLast === null
              ? '—'
              : daysSinceLast === 0
              ? 'Today'
              : `${daysSinceLast}d ago`}
          </p>
        </div>
        <div className="bg-gray-50 rounded-lg p-2">
          <p className="text-xs text-gray-500 uppercase tracking-wide">
            Daily streak
          </p>
          <p className="text-lg font-bold text-primary-700 mt-1">{streak}</p>
        </div>
        <div className="bg-gray-50 rounded-lg p-2">
          <p className="text-xs text-gray-500 uppercase tracking-wide">
            Concerns (30d)
          </p>
          <p
            className={`text-lg font-bold mt-1 ${
              (summary?.concernsLast30 || 0) > 0
                ? 'text-warning-700'
                : 'text-gray-900'
            }`}
          >
            {summary?.concernsLast30 ?? 0}
          </p>
        </div>
      </div>

      {summary?.last && lastConcerns > 0 && (
        <div className="mt-3 text-xs bg-warning-50 border border-warning-200 rounded-md p-2 flex items-start gap-2">
          <FiAlertTriangle className="w-4 h-4 text-warning-700 shrink-0 mt-0.5" />
          <span>
            {lastConcerns} concern{lastConcerns === 1 ? '' : 's'} flagged on
            your last check. Persistent issues warrant a podiatry visit.
          </span>
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Log foot inspection"
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-sm text-gray-600">
            Inspect both feet (tops, bottoms, between toes). Mark anything
            unusual as a concern; add a note if helpful.
          </p>

          <div className="space-y-2">
            {ITEMS.map((item) => {
              const state = items[item.key];
              return (
                <div
                  key={item.key}
                  className={`border rounded-lg p-3 transition-colors ${
                    state.status === 'concern'
                      ? 'border-warning-300 bg-warning-50'
                      : 'border-gray-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-medium text-gray-900">
                      {item.label}
                    </span>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => setStatus(item.key, 'ok')}
                        className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                          state.status === 'ok'
                            ? 'bg-success-500 border-success-500 text-white'
                            : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        OK
                      </button>
                      <button
                        type="button"
                        onClick={() => setStatus(item.key, 'concern')}
                        className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                          state.status === 'concern'
                            ? 'bg-warning-500 border-warning-500 text-white'
                            : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        Concern
                      </button>
                    </div>
                  </div>
                  {state.status === 'concern' && (
                    <input
                      type="text"
                      className="input mt-2 text-sm"
                      placeholder="What did you notice? (location, size, when started)"
                      value={state.notes}
                      onChange={(e) => setNotes(item.key, e.target.value)}
                    />
                  )}
                </div>
              );
            })}
          </div>

          {concernCount > 0 && (
            <div className="bg-warning-50 border border-warning-200 rounded-lg p-3 text-sm text-warning-900">
              <strong>{concernCount} concern{concernCount === 1 ? '' : 's'} noted.</strong>
              {concernCount >= 3 || items.ulcers.status === 'concern' ? (
                <p className="mt-1">
                  This level warrants prompt evaluation by your doctor or a
                  podiatrist — diabetic foot ulcers can deteriorate quickly.
                </p>
              ) : (
                <p className="mt-1">
                  Watch closely. If it doesn't resolve in 24-48 hours or gets
                  worse, contact your doctor.
                </p>
              )}
            </div>
          )}

          <div>
            <label className="label">Overall notes (optional)</label>
            <textarea
              className="input"
              rows="2"
              value={overallNotes}
              onChange={(e) => setOverallNotes(e.target.value)}
              placeholder="Any general observations…"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setModalOpen(false)}
              disabled={saving}
            >
              <FiX className="w-4 h-4 mr-1" /> Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <FiCheckCircle className="w-4 h-4 mr-1" />
              {saving ? 'Saving…' : 'Save check'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default FootCareCard;
