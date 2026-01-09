import React from 'react';
import { FiTrendingUp, FiTrendingDown, FiActivity } from 'react-icons/fi';
import { SkeletonCard } from '../common/Loader';

const HealthStats = ({ stats, loading = false }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  const statCards = [
    {
      label: 'Average Weight',
      value: stats.averages?.weight || '--',
      unit: 'kg',
      trend: stats.trends?.weight?.length > 1 ? 'up' : null,
      color: 'primary',
    },
    {
      label: 'Average Heart Rate',
      value: stats.averages?.heartRate || '--',
      unit: 'bpm',
      trend: stats.trends?.heartRate?.length > 1 ? 'stable' : null,
      color: 'danger',
    },
    {
      label: 'Average BP (Systolic)',
      value: stats.averages?.bloodPressureSystolic || '--',
      unit: 'mmHg',
      trend: stats.trends?.bloodPressure?.length > 1 ? 'stable' : null,
      color: 'warning',
    },
    {
      label: 'Total Records',
      value: stats.totalRecords || 0,
      unit: 'entries',
      trend: null,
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

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {statCards.map((stat, index) => {
        const { bg, icon: iconColor } = colorClasses[stat.color];

        return (
          <div
            key={index}
            className="card hover:shadow-card-hover transition-shadow duration-200"
          >
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-gray-600">{stat.label}</p>
              <div
                className={`w-10 h-10 ${bg} rounded-lg flex items-center justify-center`}
              >
                <FiActivity className={`w-5 h-5 ${iconColor}`} />
              </div>
            </div>

            <div className="flex items-baseline gap-2">
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <span className="text-sm text-gray-600">{stat.unit}</span>
            </div>

            {stat.trend && (
              <div className="flex items-center gap-1 mt-2">
                {stat.trend === 'up' ? (
                  <FiTrendingUp className="w-4 h-4 text-success-600" />
                ) : stat.trend === 'down' ? (
                  <FiTrendingDown className="w-4 h-4 text-danger-600" />
                ) : (
                  <FiActivity className="w-4 h-4 text-gray-400" />
                )}
                <span className="text-xs text-gray-500">
                  {stat.trend === 'up'
                    ? 'Increasing'
                    : stat.trend === 'down'
                    ? 'Decreasing'
                    : 'Stable'}
                </span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default HealthStats;