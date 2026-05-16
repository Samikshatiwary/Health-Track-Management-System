import React, { useEffect, useMemo, useState } from 'react';
import {
  FiPlus,
  FiUpload,
  FiTrash2,
  FiAlertTriangle,
  FiAlertCircle,
  FiCheck,
  FiTrendingUp,
} from 'react-icons/fi';
import { format } from 'date-fns';
import {
  getLabResults,
  deleteLabResult,
  createLabResults,
  getBiomarkers,
} from '@/api/labResults.api';
import { useProfileStore } from '@/store';
import Modal from '@/components/common/Modal';
import LabReportUploader from '@/components/lab/LabReportUploader';
import LabTrendChart from '@/components/lab/LabTrendChart';
import toast from 'react-hot-toast';

const FLAG_TONE = {
  normal: 'bg-success-50 text-success-700',
  low: 'bg-warning-50 text-warning-800',
  high: 'bg-warning-50 text-warning-800',
  'critical-low': 'bg-danger-50 text-danger-800',
  'critical-high': 'bg-danger-50 text-danger-800',
  unknown: 'bg-gray-50 text-gray-600',
};

const FLAG_LABEL = {
  normal: 'Normal',
  low: 'Low',
  high: 'High',
  'critical-low': 'Critical low',
  'critical-high': 'Critical high',
  unknown: '—',
};

const flagIcon = (flag) =>
  flag === 'critical-low' || flag === 'critical-high'
    ? FiAlertTriangle
    : flag === 'low' || flag === 'high'
    ? FiAlertCircle
    : FiCheck;

const todayStr = () => new Date().toISOString().slice(0, 10);

const LabResults = () => {
  const { activeProfileId } = useProfileStore();
  const [results, setResults] = useState([]);
  const [biomarkers, setBiomarkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ biomarker: '' });
  const [uploadOpen, setUploadOpen] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [manualForm, setManualForm] = useState({
    biomarker: '',
    value: '',
    unit: '',
    date: todayStr(),
  });
  const [trendBiomarker, setTrendBiomarker] = useState(null);

  const refresh = async () => {
    setLoading(true);
    try {
      const params = filter.biomarker ? { biomarker: filter.biomarker } : {};
      const response = await getLabResults({ ...params, limit: 100 });
      setResults(response.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getBiomarkers().then((res) => setBiomarkers(res.data || []));
  }, []);

  useEffect(() => {
    refresh();
  }, [activeProfileId, filter.biomarker]);

  const biomarkersByCategory = useMemo(() => {
    const map = new Map();
    for (const bio of biomarkers) {
      if (!map.has(bio.category)) map.set(bio.category, []);
      map.get(bio.category).push(bio);
    }
    return Array.from(map.entries());
  }, [biomarkers]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this result?')) return;
    await deleteLabResult(id);
    toast.success('Deleted');
    refresh();
  };

  const handleManualSave = async (e) => {
    e.preventDefault();
    const bio = biomarkers.find((b) => b.key === manualForm.biomarker);
    if (!bio || manualForm.value === '') {
      toast.error('Pick a biomarker and enter a value');
      return;
    }
    const ref = bio.ref?.default || bio.ref?.male || bio.ref?.female;
    await createLabResults({
      biomarker: bio.key,
      label: bio.label,
      category: bio.category,
      value: parseFloat(manualForm.value),
      unit: manualForm.unit || bio.unit,
      referenceRange: ref ? { low: ref[0], high: ref[1] } : undefined,
      date: manualForm.date,
      source: 'manual',
    });
    toast.success(`${bio.label} saved`);
    setManualOpen(false);
    setManualForm({ biomarker: '', value: '', unit: '', date: todayStr() });
    refresh();
  };

  const grouped = useMemo(() => {
    const map = new Map();
    for (const result of results) {
      const key = result.biomarker;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(result);
    }
    return Array.from(map.entries()).map(([key, items]) => ({
      key,
      label: items[0].label || key,
      category: items[0].category,
      latest: items[0], // results come pre-sorted desc by date
      history: items,
    }));
  }, [results]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-heading font-bold text-gray-900">
            Lab results
          </h1>
          <p className="text-gray-600 mt-1">
            Snap a photo of any lab report — we'll extract the values for you to review.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setManualOpen(true)}
            className="btn btn-outline"
          >
            <FiPlus className="w-4 h-4 mr-1" /> Manual entry
          </button>
          <button
            onClick={() => setUploadOpen(true)}
            className="btn btn-primary"
          >
            <FiUpload className="w-4 h-4 mr-1" /> Upload report
          </button>
        </div>
      </div>

      <div className="card">
        <label className="text-xs uppercase tracking-wide text-gray-500 block mb-2">
          Filter by biomarker
        </label>
        <select
          className="input max-w-md"
          value={filter.biomarker}
          onChange={(e) =>
            setFilter((prev) => ({ ...prev, biomarker: e.target.value }))
          }
        >
          <option value="">All biomarkers</option>
          {biomarkersByCategory.map(([category, list]) => (
            <optgroup key={category} label={category}>
              {list.map((bio) => (
                <option key={bio.key} value={bio.key}>
                  {bio.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="text-sm text-gray-500">Loading…</p>
      ) : grouped.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-500 mb-4">
            No lab results yet. Upload a report photo or add values manually.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {grouped.map((group) => {
            const Icon = flagIcon(group.latest.flag);
            const tone = FLAG_TONE[group.latest.flag] || FLAG_TONE.unknown;
            return (
              <div key={group.key} className="card">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {group.label}
                    </h3>
                    <p className="text-xs text-gray-500 capitalize">
                      {group.category}
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      setTrendBiomarker({
                        key: group.key,
                        label: group.label,
                        unit: group.latest.unit,
                      })
                    }
                    className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1"
                  >
                    <FiTrendingUp /> Trend
                  </button>
                </div>

                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-3xl font-bold text-gray-900">
                    {group.latest.value}
                  </span>
                  <span className="text-sm text-gray-500">
                    {group.latest.unit}
                  </span>
                  <span
                    className={`ml-auto flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${tone}`}
                  >
                    <Icon className="w-3 h-3" />
                    {FLAG_LABEL[group.latest.flag] || group.latest.flag}
                  </span>
                </div>

                {group.latest.referenceRange && (
                  <p className="text-xs text-gray-500 mb-3">
                    Reference: {group.latest.referenceRange.low} –{' '}
                    {group.latest.referenceRange.high} {group.latest.unit}
                  </p>
                )}

                <div className="border-t border-gray-100 pt-2 space-y-1 max-h-32 overflow-y-auto">
                  {group.history.map((entry) => (
                    <div
                      key={entry._id}
                      className="flex items-center justify-between text-xs"
                    >
                      <span className="text-gray-500">
                        {format(new Date(entry.date), 'd MMM yyyy')}
                      </span>
                      <span className="font-medium">
                        {entry.value} {entry.unit}
                      </span>
                      <button
                        onClick={() => handleDelete(entry._id)}
                        className="text-gray-400 hover:text-danger-600"
                        title="Delete"
                      >
                        <FiTrash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Upload lab report"
        size="xl"
      >
        <LabReportUploader
          onSaved={() => {
            setUploadOpen(false);
            refresh();
          }}
        />
      </Modal>

      <Modal
        isOpen={manualOpen}
        onClose={() => setManualOpen(false)}
        title="Add lab result manually"
      >
        <form onSubmit={handleManualSave} className="space-y-3">
          <div>
            <label className="label">Biomarker</label>
            <select
              required
              className="input"
              value={manualForm.biomarker}
              onChange={(e) =>
                setManualForm((prev) => ({
                  ...prev,
                  biomarker: e.target.value,
                  unit:
                    biomarkers.find((b) => b.key === e.target.value)?.unit ||
                    prev.unit,
                }))
              }
            >
              <option value="">Select…</option>
              {biomarkersByCategory.map(([category, list]) => (
                <optgroup key={category} label={category}>
                  {list.map((bio) => (
                    <option key={bio.key} value={bio.key}>
                      {bio.label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Value</label>
              <input
                type="number"
                step="any"
                required
                className="input"
                value={manualForm.value}
                onChange={(e) =>
                  setManualForm((prev) => ({ ...prev, value: e.target.value }))
                }
              />
            </div>
            <div>
              <label className="label">Unit</label>
              <input
                type="text"
                className="input"
                value={manualForm.unit}
                onChange={(e) =>
                  setManualForm((prev) => ({ ...prev, unit: e.target.value }))
                }
              />
            </div>
          </div>
          <div>
            <label className="label">Date</label>
            <input
              type="date"
              className="input"
              value={manualForm.date}
              onChange={(e) =>
                setManualForm((prev) => ({ ...prev, date: e.target.value }))
              }
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setManualOpen(false)}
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

      <Modal
        isOpen={!!trendBiomarker}
        onClose={() => setTrendBiomarker(null)}
        title={trendBiomarker ? `${trendBiomarker.label} — trend` : ''}
      >
        {trendBiomarker && (
          <LabTrendChart
            biomarker={trendBiomarker.key}
            label={trendBiomarker.label}
            unit={trendBiomarker.unit}
          />
        )}
      </Modal>
    </div>
  );
};

export default LabResults;
