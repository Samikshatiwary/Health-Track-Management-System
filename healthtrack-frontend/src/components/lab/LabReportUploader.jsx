import React, { useRef, useState } from 'react';
import {
  FiUploadCloud,
  FiCheck,
  FiX,
  FiAlertTriangle,
  FiAlertCircle,
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import { extractFromImage, createLabResults } from '@/api/labResults.api';
import { Spinner } from '../common/Loader';

const FLAG_TONE = {
  normal: 'bg-success-50 text-success-700 border-success-200',
  low: 'bg-warning-50 text-warning-800 border-warning-200',
  high: 'bg-warning-50 text-warning-800 border-warning-200',
  'critical-low': 'bg-danger-50 text-danger-800 border-danger-200',
  'critical-high': 'bg-danger-50 text-danger-800 border-danger-200',
  unknown: 'bg-gray-50 text-gray-700 border-gray-200',
};

const FLAG_LABEL = {
  normal: 'Normal',
  low: 'Low',
  high: 'High',
  'critical-low': 'Critical low',
  'critical-high': 'Critical high',
  unknown: '—',
};

const todayStr = () => new Date().toISOString().slice(0, 10);

const LabReportUploader = ({ onSaved }) => {
  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [rawText, setRawText] = useState('');
  const [rows, setRows] = useState([]); // editable extracted rows
  const [reportDate, setReportDate] = useState(todayStr());
  const [saving, setSaving] = useState(false);

  const handleSelect = (selected) => {
    if (!selected) return;
    if (!selected.type.startsWith('image/')) {
      toast.error('Please pick an image (JPG, PNG, GIF). PDFs not supported yet.');
      return;
    }
    setFile(selected);
    setRows([]);
    setRawText('');
  };

  const handleExtract = async () => {
    if (!file) return;
    setUploading(true);
    try {
      const response = await extractFromImage(file);
      const extracted = response.data?.extracted || [];
      setRawText(response.data?.rawText || '');
      if (extracted.length === 0) {
        toast.error('No biomarkers detected. Try a clearer photo or enter values manually.');
      }
      setRows(
        extracted.map((row) => ({
          ...row,
          included: true,
          editValue: row.value,
          editUnit: row.unit || '',
          editLabel: row.label || row.biomarker,
        }))
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'OCR extraction failed');
    } finally {
      setUploading(false);
    }
  };

  const updateRow = (idx, patch) => {
    setRows((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, ...patch } : row))
    );
  };

  const handleSave = async () => {
    const selected = rows.filter((r) => r.included);
    if (!selected.length) {
      toast.error('Pick at least one row to save');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        results: selected.map((r) => ({
          biomarker: r.biomarker,
          label: r.editLabel,
          category: r.category,
          value: parseFloat(r.editValue),
          unit: r.editUnit,
          referenceRange: r.referenceRange,
          date: reportDate,
          source: 'ocr',
        })),
      };
      const response = await createLabResults(payload);
      toast.success(`Saved ${response.count} result${response.count === 1 ? '' : 's'}`);
      setRows([]);
      setFile(null);
      setRawText('');
      onSaved?.(response.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const reset = () => {
    setFile(null);
    setRows([]);
    setRawText('');
  };

  return (
    <div className="space-y-4">
      {!rows.length && (
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleSelect(e.dataTransfer.files?.[0]);
          }}
          className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-primary-400 hover:bg-primary-50/30 transition-colors"
        >
          <FiUploadCloud className="w-10 h-10 mx-auto text-gray-400 mb-3" />
          <p className="text-sm font-medium text-gray-700">
            {file ? file.name : 'Drop a lab report photo here or click to browse'}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            JPG, PNG, or GIF · max 10 MB · clear, well-lit photos work best
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleSelect(e.target.files?.[0])}
          />
        </div>
      )}

      {file && !rows.length && (
        <div className="flex items-center justify-end gap-2">
          <button onClick={reset} className="btn btn-outline" disabled={uploading}>
            Clear
          </button>
          <button
            onClick={handleExtract}
            className="btn btn-primary"
            disabled={uploading}
          >
            {uploading ? (
              <>
                <Spinner className="mr-2" /> Reading…
              </>
            ) : (
              'Extract values'
            )}
          </button>
        </div>
      )}

      {rows.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h3 className="font-heading font-semibold text-gray-900">
                Review extracted values
              </h3>
              <p className="text-xs text-gray-500">
                {rows.length} biomarker{rows.length === 1 ? '' : 's'} detected.
                Uncheck rows you don't want, edit values to fix OCR mistakes.
              </p>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">
                Report date
              </label>
              <input
                type="date"
                value={reportDate}
                onChange={(e) => setReportDate(e.target.value)}
                className="input py-1.5"
              />
            </div>
          </div>

          <div className="border border-gray-200 rounded-lg divide-y divide-gray-100 max-h-[420px] overflow-y-auto">
            {rows.map((row, idx) => {
              const tone = FLAG_TONE[row.flag] || FLAG_TONE.unknown;
              const FlagIcon =
                row.flag === 'critical-low' || row.flag === 'critical-high'
                  ? FiAlertTriangle
                  : row.flag === 'low' || row.flag === 'high'
                  ? FiAlertCircle
                  : FiCheck;
              return (
                <div
                  key={`${row.biomarker}-${idx}`}
                  className={`px-3 py-3 flex items-center gap-3 ${
                    row.included ? '' : 'opacity-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={row.included}
                    onChange={(e) =>
                      updateRow(idx, { included: e.target.checked })
                    }
                    className="w-4 h-4 text-primary-600"
                  />

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {row.label}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {row.rawLine}
                    </p>
                  </div>

                  <input
                    type="number"
                    step="any"
                    value={row.editValue}
                    onChange={(e) =>
                      updateRow(idx, { editValue: e.target.value })
                    }
                    className="input w-24 py-1.5"
                  />
                  <input
                    type="text"
                    value={row.editUnit}
                    onChange={(e) =>
                      updateRow(idx, { editUnit: e.target.value })
                    }
                    placeholder="unit"
                    className="input w-20 py-1.5"
                  />

                  {row.referenceRange && (
                    <span className="text-xs text-gray-500 whitespace-nowrap hidden md:inline">
                      ref {row.referenceRange.low}–{row.referenceRange.high}
                    </span>
                  )}

                  <span
                    className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full border ${tone}`}
                  >
                    <FlagIcon className="w-3 h-3" />
                    {FLAG_LABEL[row.flag] || row.flag}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex justify-end gap-2">
            <button onClick={reset} className="btn btn-outline" disabled={saving}>
              <FiX className="w-4 h-4 mr-1" /> Discard
            </button>
            <button
              onClick={handleSave}
              className="btn btn-primary"
              disabled={saving}
            >
              {saving ? (
                <>
                  <Spinner className="mr-2" /> Saving…
                </>
              ) : (
                <>Save {rows.filter((r) => r.included).length} result(s)</>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default LabReportUploader;
