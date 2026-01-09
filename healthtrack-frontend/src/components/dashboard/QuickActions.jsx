import React from 'react';
import { Link } from 'react-router-dom';
import { FiPlus, FiActivity, FiPackage, FiCalendar, FiFolder } from 'react-icons/fi';

const QuickActions = () => {
  const actions = [
    {
      title: 'Add Health Metric',
      description: 'Track your weight, BP, heart rate',
      icon: FiActivity,
      color: 'primary',
      link: '/health-metrics?action=add',
    },
    {
      title: 'Add Medicine',
      description: 'Set up medicine reminders',
      icon: FiPackage,
      color: 'success',
      link: '/medicines?action=add',
    },
    {
      title: 'Book Appointment',
      description: 'Schedule with your doctor',
      icon: FiCalendar,
      color: 'warning',
      link: '/appointments?action=add',
    },
    {
      title: 'Upload Record',
      description: 'Store medical documents',
      icon: FiFolder,
      color: 'info',
      link: '/health-records?action=add',
    },
  ];

  const colorClasses = {
    primary: {
      bg: 'bg-primary-50 hover:bg-primary-100',
      icon: 'text-primary-600',
      border: 'border-primary-200',
    },
    success: {
      bg: 'bg-success-50 hover:bg-success-100',
      icon: 'text-success-600',
      border: 'border-success-200',
    },
    warning: {
      bg: 'bg-warning-50 hover:bg-warning-100',
      icon: 'text-warning-600',
      border: 'border-warning-200',
    },
    info: {
      bg: 'bg-primary-50 hover:bg-primary-100',
      icon: 'text-primary-600',
      border: 'border-primary-200',
    },
  };

  return (
    <div className="card">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {actions.map((action, index) => {
          const Icon = action.icon;
          const { bg, icon: iconColor, border } = colorClasses[action.color];

          return (
            <Link
              key={index}
              to={action.link}
              className={`
                ${bg} border ${border} rounded-lg p-4
                transition-all duration-200
                hover:shadow-md
                group
              `}
            >
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0">
                  <Icon className={`w-6 h-6 ${iconColor}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold text-gray-900 mb-1 group-hover:text-primary-600 transition-colors">
                    {action.title}
                  </h4>
                  <p className="text-xs text-gray-600">{action.description}</p>
                </div>
                <FiPlus className={`w-5 h-5 ${iconColor} flex-shrink-0`} />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default QuickActions;