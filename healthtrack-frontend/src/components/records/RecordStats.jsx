import React from 'react';
import { FiFolder, FiFile, FiCalendar } from 'react-icons/fi';
import { RECORD_TYPES } from '@/utils/constants';

const RecordStats = ({ records, loading = false }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[...Array(3)].map((_, index) => (
          <div key={index} className="card animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          </div>
        ))}
      </div>
    );
  }

  const stats = {
    total: records?.length || 0,
    totalFiles: records?.reduce((sum, record) => sum + (record.files?.length || 0), 0) || 0,
    byType: {},
  };

  // Count by type
  RECORD_TYPES.forEach((type) => {
    stats.byType[type.value] = records?.filter((r) => r.type === type.value).length || 0;
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Total Records */}
      <div className="card">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-medium text-gray-600">Total Records</p>
          <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center">
            <FiFolder className="w-5 h-5 text-primary-600" />
          </div>
        </div>
        <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
      </div>

      {/* Total Files */}
      <div className="card">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-medium text-gray-600">Total Files</p>
          <div className="w-10 h-10 bg-success-50 rounded-lg flex items-center justify-center">
            <FiFile className="w-5 h-5 text-success-600" />
          </div>
        </div>
        <p className="text-3xl font-bold text-gray-900">{stats.totalFiles}</p>
      </div>

      {/* Recent Records */}
      <div className="card">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-medium text-gray-600">This Month</p>
          <div className="w-10 h-10 bg-warning-50 rounded-lg flex items-center justify-center">
            <FiCalendar className="w-5 h-5 text-warning-600" />
          </div>
        </div>
        <p className="text-3xl font-bold text-gray-900">
          {records?.filter((r) => {
            const recordDate = new Date(r.date);
            const now = new Date();
            return (
              recordDate.getMonth() === now.getMonth() &&
              recordDate.getFullYear() === now.getFullYear()
            );
          }).length || 0}
        </p>
      </div>
    </div>
  );
};

export default RecordStats;