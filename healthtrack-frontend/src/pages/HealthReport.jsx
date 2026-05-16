import React, { useEffect, useState } from 'react';
import {
  FiCheckCircle,
  FiAlertTriangle,
  FiAlertCircle,
  FiArrowRight,
  FiRefreshCw,
  FiPrinter,
  FiInfo,
} from 'react-icons/fi';
import { format } from 'date-fns';
import { getHealthReport } from '@/api/advisor.api';
import { useProfileStore } from '@/store';
import toast from 'react-hot-toast';

// Severity → icon + tone
const SEVERITY = {
  critical: {
    Icon: FiAlertTriangle,
    accent: 'border-l-danger-500',
    chip: 'bg-danger-100 text-danger-800',
    label: 'Critical',
  },
  warning: {
    Icon: FiAlertTriangle,
    accent: 'border-l-warning-500',
    chip: 'bg-warning-100 text-warning-800',
    label: 'Warning',
  },
  info: {
    Icon: FiAlertCircle,
    accent: 'border-l-primary-500',
    chip: 'bg-primary-100 text-primary-800',
    label: 'Heads up',
  },
  good: {
    Icon: FiCheckCircle,
    accent: 'border-l-success-500',
    chip: 'bg-success-100 text-success-800',
    label: 'On track',
  },
};

const scoreColor = (score) => {
  if (score === null || score === undefined) return '#9ca3af';
  if (score >= 80) return '#22c55e';
  if (score >= 60) return '#f59e0b';
  return '#ef4444';
};

const ScoreRing = ({ score, label }) => {
  const value = score ?? 0;
  const circumference = 2 * Math.PI * 60;
  const offset = circumference - (value / 100) * circumference;
  const color = scoreColor(score);
  return (
    <div className="relative w-44 h-44 mx-auto">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 140 140">
        <circle
          cx="70"
          cy="70"
          r="60"
          stroke="#e5e7eb"
          strokeWidth="12"
          fill="none"
        />
        <circle
          cx="70"
          cy="70"
          r="60"
          stroke={color}
          strokeWidth="12"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <p className="text-4xl font-bold" style={{ color }}>
          {score === null || score === undefined ? '—' : score}
        </p>
        <p className="text-xs text-gray-500 mt-1">{label}</p>
      </div>
    </div>
  );
};

const InsightCard = ({ insight }) => {
  const tone = SEVERITY[insight.severity] || SEVERITY.info;
  const Icon = tone.Icon;
  return (
    <div
      className={`bg-white border-l-4 ${tone.accent} rounded-lg shadow-sm p-4 print:break-inside-avoid`}
    >
      <div className="flex items-start gap-3">
        <Icon className="w-5 h-5 mt-0.5 text-gray-500 shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-gray-900">{insight.title}</h3>
            <span
              className={`text-[10px] uppercase tracking-wide font-bold px-2 py-0.5 rounded-full ${tone.chip}`}
            >
              {tone.label}
            </span>
          </div>
          <p className="text-sm text-gray-600 mt-1 leading-relaxed">
            {insight.body}
          </p>
          {insight.recommendation && (
            <div className="mt-2 flex items-start gap-1.5 text-sm text-gray-800">
              <FiArrowRight className="w-4 h-4 mt-0.5 text-primary-500 shrink-0" />
              <p>{insight.recommendation}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const ComponentScoreBar = ({ name, score, weight }) => {
  if (score === null || score === undefined) {
    return (
      <div className="text-xs">
        <div className="flex justify-between text-gray-400">
          <span className="capitalize">{name}</span>
          <span>no data</span>
        </div>
      </div>
    );
  }
  const color = scoreColor(score);
  return (
    <div className="text-xs">
      <div className="flex justify-between mb-1">
        <span className="capitalize text-gray-700">{name}</span>
        <span className="font-medium text-gray-900">
          {score}
          <span className="text-gray-400 ml-1">({weight}%)</span>
        </span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-1.5">
        <div
          className="h-1.5 rounded-full transition-all"
          style={{ width: `${score}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
};

const Column = ({ title, count, icon: Icon, accent, children, empty }) => (
  <section>
    <div className="flex items-center gap-2 mb-3">
      <Icon className={`w-5 h-5 ${accent}`} />
      <h2 className="font-heading text-lg font-semibold text-gray-900">
        {title}
      </h2>
      <span className="text-xs text-gray-500">({count})</span>
    </div>
    <div className="space-y-3">
      {count === 0 ? (
        <p className="text-sm text-gray-500 italic">{empty}</p>
      ) : (
        children
      )}
    </div>
  </section>
);

const HealthReport = () => {
  const { activeProfileId } = useProfileStore();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const response = await getHealthReport(90);
      setReport(response.data);
    } catch (err) {
      toast.error('Could not generate report');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [activeProfileId]);

  if (loading && !report) {
    return <p className="text-gray-500 text-sm">Generating your report…</p>;
  }
  if (!report) {
    return (
      <div className="card text-center py-12">
        <p className="text-gray-500">No report available.</p>
        <button onClick={fetchReport} className="btn btn-primary mt-4">
          Retry
        </button>
      </div>
    );
  }

  const { score, doingWell = [], watch = [], doThisWeek = [], meta } = report;

  return (
    <div className="space-y-6 print:space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3 print:hidden">
        <div>
          <h1 className="text-3xl font-heading font-bold text-gray-900">
            Health report
          </h1>
          <p className="text-gray-600 mt-1 text-sm">
            Generated for <span className="font-medium">{meta.profileName}</span>
            {meta.age != null ? ` · ${meta.age} yrs` : ''} ·{' '}
            {format(new Date(meta.generatedAt), 'd MMM yyyy, HH:mm')} · last{' '}
            {meta.periodDays} days
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => window.print()}
            className="btn btn-outline"
            aria-label="Print"
          >
            <FiPrinter className="w-4 h-4 mr-1" /> Print
          </button>
          <button
            onClick={fetchReport}
            className="btn btn-primary"
            disabled={loading}
          >
            <FiRefreshCw className={`w-4 h-4 mr-1 ${loading ? 'animate-spin' : ''}`} />
            Regenerate
          </button>
        </div>
      </div>

      <div className="card grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        <div>
          <ScoreRing score={score?.composite} label="Health score" />
          {score?.confidence !== undefined && score.confidence < 1 && (
            <p className="text-center text-xs text-gray-400 mt-2">
              {Math.round(score.confidence * 100)}% data confidence
            </p>
          )}
        </div>
        <div className="md:col-span-2 space-y-2">
          <p className="text-xs uppercase tracking-wide text-gray-500">
            How we got this score
          </p>
          {Object.entries(score?.components || {}).map(([name, value]) => (
            <ComponentScoreBar
              key={name}
              name={name}
              score={value}
              weight={score.weights[name]}
            />
          ))}
          {score?.composite === null && (
            <p className="text-sm text-gray-500 mt-3 flex items-start gap-1.5">
              <FiInfo className="w-4 h-4 mt-0.5 shrink-0" />
              Not enough data yet. Log a few BP readings, weight entries, and a
              recent lab panel — the score will appear here.
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Column
          title="Doing well"
          count={doingWell.length}
          icon={FiCheckCircle}
          accent="text-success-600"
          empty="Nothing flagged yet — log more data to see what's going well."
        >
          {doingWell.map((insight) => (
            <InsightCard key={insight.id} insight={insight} />
          ))}
        </Column>

        <Column
          title="Watch"
          count={watch.length}
          icon={FiAlertCircle}
          accent="text-warning-600"
          empty="Nothing on the watchlist right now."
        >
          {watch.map((insight) => (
            <InsightCard key={insight.id} insight={insight} />
          ))}
        </Column>

        <Column
          title="Do this week"
          count={doThisWeek.length}
          icon={FiAlertTriangle}
          accent="text-danger-600"
          empty="No immediate action items."
        >
          {doThisWeek.map((insight) => (
            <InsightCard key={insight.id} insight={insight} />
          ))}
        </Column>
      </div>

      <div className="card text-xs text-gray-500 print:break-inside-avoid">
        <p className="font-semibold text-gray-700 mb-1">About this report</p>
        <p>
          Generated from {meta.dataPoints.metrics} metric readings,{' '}
          {meta.dataPoints.labs} lab biomarkers, {meta.dataPoints.activeMeds}{' '}
          active medicines
          {meta.dataPoints.glucoseReadings
            ? `, ${meta.dataPoints.glucoseReadings} glucose readings`
            : ''}{' '}
          over the last {meta.periodDays} days.
        </p>
        <p className="mt-2">
          This report applies general clinical rules of thumb and is not a
          diagnosis. Always discuss with a qualified healthcare provider before
          making decisions about medication, treatment, or lifestyle.
        </p>
      </div>
    </div>
  );
};

export default HealthReport;
