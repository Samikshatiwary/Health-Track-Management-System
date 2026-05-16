import React, { useEffect, useState } from 'react';
import {
  FiAlertTriangle,
  FiAlertCircle,
  FiInfo,
  FiCoffee,
  FiPackage,
  FiActivity,
  FiEye,
  FiHeart,
  FiArrowRight,
} from 'react-icons/fi';
import { getPrecautions } from '@/api/precautions.api';
import { useProfileStore } from '@/store';

const CATEGORY_META = {
  medication: { label: 'Medication watch-outs', icon: FiPackage },
  food: { label: 'Food guidance', icon: FiCoffee },
  lifestyle: { label: 'Lifestyle', icon: FiActivity },
  monitoring: { label: 'Monitoring schedule', icon: FiEye },
  'symptoms-to-watch': { label: 'Symptoms to watch', icon: FiHeart },
};

const SEVERITY_META = {
  severe: {
    Icon: FiAlertTriangle,
    accent: 'border-l-danger-500',
    chip: 'bg-danger-100 text-danger-800',
    label: 'High priority',
  },
  moderate: {
    Icon: FiAlertCircle,
    accent: 'border-l-warning-500',
    chip: 'bg-warning-100 text-warning-800',
    label: 'Moderate',
  },
  info: {
    Icon: FiInfo,
    accent: 'border-l-primary-500',
    chip: 'bg-primary-100 text-primary-800',
    label: 'Good to know',
  },
};

const TRIGGER_LABEL = {
  medicine: 'Medicine',
  condition: 'Condition',
  lifeStage: 'Life stage',
};

const labelize = (s) =>
  s
    ? s
        .split('-')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ')
    : '';

const PrecautionCard = ({ rule }) => {
  const sev = SEVERITY_META[rule.severity] || SEVERITY_META.info;
  const Icon = sev.Icon;
  return (
    <div
      className={`bg-white border border-gray-200 border-l-4 ${sev.accent} rounded-lg p-4`}
    >
      <div className="flex items-start gap-3">
        <Icon className="w-5 h-5 text-gray-500 mt-0.5 shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h3 className="font-semibold text-gray-900">{rule.title}</h3>
            <span
              className={`text-[10px] uppercase tracking-wide font-bold px-2 py-0.5 rounded-full ${sev.chip}`}
            >
              {sev.label}
            </span>
            <span className="text-[10px] uppercase tracking-wide text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
              {labelize(rule.trigger.value)}
            </span>
          </div>
          <p className="text-sm text-gray-700 leading-relaxed">{rule.body}</p>

          {rule.watchFor?.length > 0 && (
            <div className="mt-2 text-xs text-gray-600">
              <span className="font-medium text-gray-700">Watch for:</span>{' '}
              {rule.watchFor.join(' · ')}
            </div>
          )}

          {rule.recommendation && (
            <div className="mt-2 flex items-start gap-1.5 text-sm text-gray-800">
              <FiArrowRight className="w-4 h-4 mt-0.5 text-primary-500 shrink-0" />
              <p>{rule.recommendation}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const Precautions = () => {
  const { activeProfileId } = useProfileStore();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getPrecautions()
      .then((r) => setData(r.data))
      .finally(() => setLoading(false));
  }, [activeProfileId]);

  if (loading && !data) {
    return <p className="text-sm text-gray-500">Loading precautions…</p>;
  }
  if (!data) return null;

  const triggersByType = (data.triggers || []).reduce((acc, t) => {
    acc[t.type] = acc[t.type] || [];
    acc[t.type].push(t.value);
    return acc;
  }, {});

  const categoriesWithRules = Object.entries(data.byCategory || {}).filter(
    ([, list]) => list.length > 0
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-bold text-gray-900">
          Precautions
        </h1>
        <p className="text-gray-600 mt-1">
          Personalized "what to avoid, what to watch" advice based on
          {data.meta?.profileName ? ` ${data.meta.profileName}'s ` : ' your '}
          active medicines, conditions, and life stage.
        </p>
      </div>

      <div className="card">
        <p className="text-xs uppercase tracking-wide text-gray-500 mb-3">
          Detected triggers
        </p>
        {data.triggers?.length === 0 ? (
          <p className="text-sm text-gray-500">
            No conditions or relevant medicines detected. Log some metrics or
            medicines and this page will populate automatically.
          </p>
        ) : (
          <div className="space-y-2">
            {Object.entries(triggersByType).map(([type, values]) => (
              <div key={type} className="flex items-start gap-2 flex-wrap">
                <span className="text-xs text-gray-500 w-24 shrink-0 pt-1">
                  {TRIGGER_LABEL[type] || type}
                </span>
                <div className="flex gap-1 flex-wrap">
                  {values.map((v) => (
                    <span
                      key={v}
                      className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full"
                    >
                      {labelize(v)}
                    </span>
                  ))}
                </div>
              </div>
            ))}
            <p className="text-xs text-gray-400 pt-2">
              {data.count} precaution{data.count === 1 ? '' : 's'} matched.
            </p>
          </div>
        )}
      </div>

      {categoriesWithRules.length === 0 ? (
        <div className="card text-center py-10 text-gray-500 text-sm">
          No precautions to surface yet. As you log medicines and metrics, this
          page will show personalized food, lifestyle, and monitoring advice.
        </div>
      ) : (
        categoriesWithRules.map(([category, rules]) => {
          const meta = CATEGORY_META[category] || {
            label: labelize(category),
            icon: FiInfo,
          };
          const Icon = meta.icon;
          return (
            <section key={category} className="space-y-3">
              <h2 className="font-heading text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Icon className="w-5 h-5 text-gray-500" />
                {meta.label}
                <span className="text-xs text-gray-400">({rules.length})</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {rules.map((rule) => (
                  <PrecautionCard key={rule.id} rule={rule} />
                ))}
              </div>
            </section>
          );
        })
      )}

      <div className="card text-xs text-gray-500">
        <p className="font-semibold text-gray-700 mb-1">About these rules</p>
        <p>
          Precautions are based on standard clinical guidance — they're a
          starting point, not a substitute for advice from your treating
          doctor. Always discuss changes to medicines, diet, or activity with
          your healthcare team.
        </p>
      </div>
    </div>
  );
};

export default Precautions;
