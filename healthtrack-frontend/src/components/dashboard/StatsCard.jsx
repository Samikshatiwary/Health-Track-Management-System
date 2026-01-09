import React from 'react';
import { FiTrendingUp, FiTrendingDown } from 'react-icons/fi';

const StatsCard = ({
  title,
  value,
  icon: Icon,
  trend,
  trendValue,
  color = 'primary',
  suffix = '',
  loading = false,
}) => {
  const colorClasses = {
    primary: {
      bg: 'bg-primary-50',
      icon: 'text-primary-600',
      text: 'text-primary-600',
    },
    success: {
      bg: 'bg-success-50',
      icon: 'text-success-600',
      text: 'text-success-600',
    },
    warning: {
      bg: 'bg-warning-50',
      icon: 'text-warning-600',
      text: 'text-warning-600',
    },
    danger: {
      bg: 'bg-danger-50',
      icon: 'text-danger-600',
      text: 'text-danger-600',
    },
    info: {
      bg: 'bg-primary-50',
      icon: 'text-primary-600',
      text: 'text-primary-600',
    },
  };

  const { bg, icon: iconColor, text: textColor } = colorClasses[color];

  if (loading) {
    return (
      <div className="card animate-pulse">
        <div className="flex items-center justify-between mb-4">
          <div className="h-4 bg-gray-200 rounded w-1/3"></div>
          <div className={`w-12 h-12 ${bg} rounded-lg`}></div>
        </div>
        <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
        <div className="h-3 bg-gray-200 rounded w-1/4"></div>
      </div>
    );
  }

  return (
    <div className="card hover:shadow-card-hover transition-shadow duration-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-gray-600">{title}</h3>
        {Icon && (
          <div className={`w-12 h-12 ${bg} rounded-lg flex items-center justify-center`}>
            <Icon className={`w-6 h-6 ${iconColor}`} />
          </div>
        )}
      </div>

      <div className="flex items-baseline gap-2 mb-2">
        <p className="text-3xl font-bold text-gray-900">
          {value}
          {suffix && <span className="text-xl text-gray-600 ml-1">{suffix}</span>}
        </p>
      </div>

      {trend && trendValue && (
        <div className="flex items-center gap-1">
          {trend === 'up' ? (
            <FiTrendingUp className="w-4 h-4 text-success-600" />
          ) : (
            <FiTrendingDown className="w-4 h-4 text-danger-600" />
          )}
          <span
            className={`text-sm font-medium ${
              trend === 'up' ? 'text-success-600' : 'text-danger-600'
            }`}
          >
            {trendValue}
          </span>
          <span className="text-sm text-gray-500">vs last month</span>
        </div>
      )}
    </div>
  );
};

export default StatsCard;