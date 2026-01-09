import React from 'react';
import { FiFilter, FiX, FiSearch } from 'react-icons/fi';
import { RECORD_TYPES } from '@/utils/constants';

const RecordFilters = ({
  filters,
  onFilterChange,
  onClearFilters,
  onSearch,
}) => {
  const hasActiveFilters =
    filters.type !== undefined ||
    filters.startDate !== undefined ||
    filters.endDate !== undefined ||
    filters.search !== undefined;

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FiFilter className="w-5 h-5 text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
        </div>
        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
          >
            <FiX className="w-4 h-4" />
            Clear All
          </button>
        )}
      </div>

      <div className="space-y-4">
        {/* Search */}
        <div>
          <label className="label">Search</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiSearch className="w-5 h-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={filters.search || ''}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="Search by title, doctor, facility..."
              className="input pl-10"
            />
          </div>
        </div>

        {/* Type Filter */}
        <div>
          <label className="label">Type</label>
          <select
            value={filters.type || ''}
            onChange={(e) => {
              const value = e.target.value;
              onFilterChange('type', value === '' ? undefined : value);
            }}
            className="input"
          >
            <option value="">All Types</option>
            {RECORD_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        {/* Date Range */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="label">From Date</label>
            <input
              type="date"
              value={filters.startDate || ''}
              onChange={(e) => onFilterChange('startDate', e.target.value || undefined)}
              className="input"
            />
          </div>
          <div>
            <label className="label">To Date</label>
            <input
              type="date"
              value={filters.endDate || ''}
              onChange={(e) => onFilterChange('endDate', e.target.value || undefined)}
              className="input"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecordFilters;