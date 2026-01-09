import React from 'react';
import { FiActivity, FiHeart, FiDroplet, FiThermometer } from 'react-icons/fi';

const HealthSummary = ({ latestMetrics, loading = false }) => {
  const metrics = [
    {
      label: 'Weight',
      value: latestMetrics?.weight?.value || '--',
      unit: latestMetrics?.weight?.unit || 'kg',
      icon: FiActivity,
      color: 'primary',
    },
    {
      label: 'Blood Pressure',
      value: latestMetrics?.bloodPressure
        ? `${latestMetrics.bloodPressure.systolic}/${latestMetrics.bloodPressure.diastolic}`
        : '--',
      unit: 'mmHg',
      icon: FiHeart,
      color: 'danger',
    },
    {
      label: 'Heart Rate',
      value: latestMetrics?.heartRate?.value || '--',
      unit: 'bpm',
      icon: FiHeart,
      color: 'warning',
    },
    {
      label: 'Blood Sugar',
      value: latestMetrics?.bloodSugar?.value || '--',
      unit: 'mg/dL',
      icon: FiDroplet,
      color: 'info',
    },
  ];

  const colorClasses = {
    primary: {
      bg: 'bg-primary-50',
      icon: 'text-primary-600',
    },
    danger: {
      bg: 'bg-danger-50',
      icon: 'text-danger-600',
    },
    warning: {
      bg: 'bg-warning-50',
      icon: 'text-warning-600',
    },
    info: {
      bg: 'bg-primary-50',
      icon: 'text-primary-600',
    },
  };

  if (loading) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Health Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, index) => (
            <div key={index} className="text-center animate-pulse">
              <div className="w-12 h-12 bg-gray-200 rounded-full mx-auto mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-16 mx-auto mb-2"></div>
              <div className="h-5 bg-gray-200 rounded w-12 mx-auto"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Health Summary</h3>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {metrics.map((metric, index) => {
          const Icon = metric.icon;
          const { bg, icon: iconColor } = colorClasses[metric.color];

          return (
            <div key={index} className="text-center">
              <div className={`w-12 h-12 ${bg} rounded-full flex items-center justify-center mx-auto mb-2`}>
                <Icon className={`w-6 h-6 ${iconColor}`} />
              </div>
              <p className="text-xs text-gray-600 mb-1">{metric.label}</p>
              <p className="text-lg font-bold text-gray-900">
                {metric.value}
                <span className="text-sm font-normal text-gray-600 ml-1">
                  {metric.unit}
                </span>
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default HealthSummary;