import React from 'react';
import { FiAlertTriangle, FiAlertCircle, FiInfo } from 'react-icons/fi';

const TONE = {
  severe: {
    container: 'bg-danger-50 border-danger-200 text-danger-900',
    badge: 'bg-danger-100 text-danger-700',
    Icon: FiAlertTriangle,
    label: 'Severe',
  },
  moderate: {
    container: 'bg-warning-50 border-warning-200 text-warning-900',
    badge: 'bg-warning-100 text-warning-700',
    Icon: FiAlertCircle,
    label: 'Moderate',
  },
  minor: {
    container: 'bg-gray-50 border-gray-200 text-gray-800',
    badge: 'bg-gray-100 text-gray-600',
    Icon: FiInfo,
    label: 'Minor',
  },
};

const InteractionWarningList = ({
  warnings = [],
  title,
  describePair,
  className = '',
}) => {
  if (!warnings.length) return null;

  return (
    <div className={`space-y-2 ${className}`}>
      {title && (
        <p className="text-sm font-semibold text-gray-700">{title}</p>
      )}
      {warnings.map((warning, idx) => {
        const tone = TONE[warning.severity] || TONE.minor;
        const Icon = tone.Icon;
        const pairLabel = describePair
          ? describePair(warning)
          : `${warning.drugA || warning.ingredientA} ↔ ${
              warning.againstMedicineName ||
              warning.drugB ||
              warning.ingredientB
            }`;
        return (
          <div
            key={`${warning.ingredientA}-${warning.ingredientB}-${idx}`}
            className={`border rounded-lg px-3 py-2 ${tone.container}`}
          >
            <div className="flex items-start gap-2">
              <Icon className="w-4 h-4 mt-0.5 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-semibold">{pairLabel}</span>
                  <span
                    className={`text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full font-bold ${tone.badge}`}
                  >
                    {tone.label}
                  </span>
                </div>
                <p className="text-xs mt-1 leading-relaxed">
                  {warning.description}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default InteractionWarningList;
