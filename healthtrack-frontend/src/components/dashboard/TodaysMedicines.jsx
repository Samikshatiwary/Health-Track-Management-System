import React from 'react';
import { Link } from 'react-router-dom';
import { FiPackage, FiCheck, FiClock } from 'react-icons/fi';
import EmptyState from '../common/EmptyState';

const TodaysMedicines = ({ medicines, onMarkTaken, loading = false }) => {
  if (loading) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Today's Medicines
        </h3>
        <div className="space-y-3">
          {[...Array(3)].map((_, index) => (
            <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg animate-pulse">
              <div className="flex-1">
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/3"></div>
              </div>
              <div className="w-20 h-8 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Today's Medicines</h3>
        <Link
          to="/medicines"
          className="text-sm text-primary-600 hover:text-primary-700 font-medium"
        >
          View All
        </Link>
      </div>

      {!medicines || medicines.length === 0 ? (
        <EmptyState
          icon={FiPackage}
          title="No medicines for today"
          description="Add your medicines to get reminders"
          actionLabel="Add Medicine"
          onAction={() => (window.location.href = '/medicines?action=add')}
        />
      ) : (
        <div className="space-y-3">
          {medicines.map((medicine) => (
            <div
              key={medicine._id}
              className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:border-primary-300 hover:shadow-sm transition-all duration-200"
            >
              <div className="flex items-start gap-3 flex-1">
                <div className="w-10 h-10 bg-success-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FiPackage className="w-5 h-5 text-success-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold text-gray-900 truncate">
                    {medicine.name}
                  </h4>
                  <p className="text-xs text-gray-600 mt-1">
                    {medicine.dosage} • {medicine.frequency.replace('-', ' ')}
                  </p>
                  {medicine.timings && medicine.timings.length > 0 && (
                    <div className="flex items-center gap-1 mt-1">
                      <FiClock className="w-3 h-3 text-gray-400" />
                      <span className="text-xs text-gray-500">
                        {medicine.timings.join(', ')}
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <button
                onClick={() => onMarkTaken(medicine._id)}
                className="btn btn-sm btn-success flex items-center gap-1 flex-shrink-0"
              >
                <FiCheck className="w-4 h-4" />
                <span>Taken</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TodaysMedicines;