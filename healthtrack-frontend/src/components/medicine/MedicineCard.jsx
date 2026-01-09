import React from 'react';
import {
  FiPackage,
  FiEdit,
  FiTrash2,
  FiClock,
  FiCalendar,
  FiUser,
  FiAlertCircle,
  FiBell,
  FiBellOff,
} from 'react-icons/fi';
import { formatDate } from '@/utils/formatters';

const MedicineCard = ({ medicine, onEdit, onDelete, onToggleActive }) => {
  const isExpired = medicine.endDate && new Date(medicine.endDate) < new Date();
  const isActive = medicine.isActive && !isExpired;

  return (
    <div
      className={`
        card hover:shadow-card-hover transition-all duration-200
        ${!isActive ? 'opacity-60' : ''}
      `}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-3 flex-1">
          <div
            className={`
              w-12 h-12 rounded-lg flex items-center justify-center
              ${isActive ? 'bg-success-50' : 'bg-gray-100'}
            `}
          >
            <FiPackage
              className={`w-6 h-6 ${isActive ? 'text-success-600' : 'text-gray-400'}`}
            />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-lg font-semibold text-gray-900 truncate">
                {medicine.name}
              </h3>
              {isExpired && (
                <span className="badge badge-danger flex items-center gap-1">
                  <FiAlertCircle className="w-3 h-3" />
                  Expired
                </span>
              )}
              {!isActive && !isExpired && (
                <span className="badge bg-gray-100 text-gray-600">Inactive</span>
              )}
            </div>
            <p className="text-sm text-gray-600">
              <span className="font-medium">{medicine.dosage}</span> •{' '}
              {medicine.frequency.replace('-', ' ')}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => onEdit(medicine)}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Edit medicine"
          >
            <FiEdit className="w-4 h-4 text-gray-600" />
          </button>
          <button
            onClick={() => onDelete(medicine)}
            className="p-2 rounded-lg hover:bg-danger-50 transition-colors"
            aria-label="Delete medicine"
          >
            <FiTrash2 className="w-4 h-4 text-danger-600" />
          </button>
        </div>
      </div>

      {/* Timings */}
      {medicine.timings && medicine.timings.length > 0 && (
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <FiClock className="w-4 h-4 text-gray-400 flex-shrink-0" />
          <div className="flex items-center gap-2 flex-wrap">
            {medicine.timings.map((time, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-sm font-medium"
              >
                {time}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Dates */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <FiCalendar className="w-4 h-4 text-gray-400" />
          <span>
            <span className="font-medium">Start:</span>{' '}
            {formatDate(medicine.startDate, 'MMM dd, yyyy')}
          </span>
        </div>

        {medicine.endDate && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <FiCalendar className="w-4 h-4 text-gray-400" />
            <span>
              <span className="font-medium">End:</span>{' '}
              {formatDate(medicine.endDate, 'MMM dd, yyyy')}
            </span>
          </div>
        )}
      </div>

      {/* Prescribed By */}
      {medicine.prescribedBy && (
        <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
          <FiUser className="w-4 h-4 text-gray-400" />
          <span>
            <span className="font-medium">Prescribed by:</span>{' '}
            {medicine.prescribedBy}
          </span>
        </div>
      )}

      {/* Instructions */}
      {medicine.instructions && (
        <div className="p-3 bg-gray-50 rounded-lg mb-3">
          <p className="text-sm text-gray-700">
            <span className="font-medium">Instructions:</span>{' '}
            {medicine.instructions}
          </p>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <div className="flex items-center gap-2">
          {medicine.reminderEnabled ? (
            <>
              <FiBell className="w-4 h-4 text-success-600" />
              <span className="text-sm text-success-600 font-medium">
                Reminders enabled
              </span>
            </>
          ) : (
            <>
              <FiBellOff className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-500">Reminders disabled</span>
            </>
          )}
        </div>

        {/* Toggle Active Status */}
        {!isExpired && (
          <button
            onClick={() => onToggleActive(medicine._id, !medicine.isActive)}
            className={`
              text-sm font-medium
              ${
                medicine.isActive
                  ? 'text-danger-600 hover:text-danger-700'
                  : 'text-primary-600 hover:text-primary-700'
              }
            `}
          >
            {medicine.isActive ? 'Mark Inactive' : 'Mark Active'}
          </button>
        )}
      </div>
    </div>
  );
};

export default MedicineCard;