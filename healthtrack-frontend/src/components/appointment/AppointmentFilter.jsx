import React from 'react';
import { FiFilter } from 'react-icons/fi';
import { APPOINTMENT_STATUS } from '@/utils/constants';

const AppointmentFilter = ({ activeFilter, onFilterChange }) => {
  const filters = [
    { value: 'all', label: 'All Appointments' },
    ...APPOINTMENT_STATUS.map((status) => ({
      value: status.value,
      label: status.label,
    })),
  ];

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <FiFilter className="w-4 h-4" />
        <span className="font-medium">Filter:</span>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {filters.map((filter) => (
          <button
            key={filter.value}
            onClick={() => onFilterChange(filter.value)}
            className={`
              px-4 py-2 rounded-lg text-sm font-medium transition-all
              ${
                activeFilter === filter.value
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }
            `}
          >
            {filter.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default AppointmentFilter;