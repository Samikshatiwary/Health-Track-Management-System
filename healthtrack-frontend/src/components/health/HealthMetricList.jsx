import React, { useState } from 'react';
import {
  FiActivity,
  FiHeart,
  FiDroplet,
  FiThermometer,
  FiEdit,
  FiTrash2,
  FiTrendingUp,
  FiTrendingDown,
} from 'react-icons/fi';
import { formatDate, formatBloodPressure } from '@/utils/formatters';
import { ConfirmModal } from '../common/Modal';
import EmptyState from '../common/EmptyState';
import { SkeletonList } from '../common/Loader';

const HealthMetricList = ({
  metrics,
  onEdit,
  onDelete,
  loading = false,
}) => {
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    metricId: null,
  });

  const handleDeleteClick = (metricId) => {
    setDeleteModal({ isOpen: true, metricId });
  };

  const handleDeleteConfirm = async () => {
    if (deleteModal.metricId) {
      await onDelete(deleteModal.metricId);
      setDeleteModal({ isOpen: false, metricId: null });
    }
  };

  if (loading) {
    return <SkeletonList count={5} />;
  }

  if (!metrics || metrics.length === 0) {
    return (
      <EmptyState
        icon={FiActivity}
        title="No health metrics found"
        description="Start tracking your health by adding your first metric"
        actionLabel="Add Health Metric"
        onAction={() => window.location.href = '/health-metrics?action=add'}
      />
    );
  }

  return (
    <>
      <div className="space-y-4">
        {metrics.map((metric) => (
          <div
            key={metric._id}
            className="card hover:shadow-card-hover transition-shadow duration-200"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-primary-50 rounded-full flex items-center justify-center">
                  <FiActivity className="w-5 h-5 text-primary-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">
                    {formatDate(metric.date, 'MMM dd, yyyy')}
                  </p>
                  <p className="text-sm text-gray-500">
                    {formatDate(metric.date, 'EEEE')}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => onEdit(metric)}
                  className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                  aria-label="Edit metric"
                >
                  <FiEdit className="w-4 h-4 text-gray-600" />
                </button>
                <button
                  onClick={() => handleDeleteClick(metric._id)}
                  className="p-2 rounded-lg hover:bg-danger-50 transition-colors"
                  aria-label="Delete metric"
                >
                  <FiTrash2 className="w-4 h-4 text-danger-600" />
                </button>
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {/* Weight */}
              {metric.weight?.value && (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center">
                    <FiActivity className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Weight</p>
                    <p className="text-sm font-semibold text-gray-900">
                      {metric.weight.value} {metric.weight.unit}
                    </p>
                  </div>
                </div>
              )}

              {/* Blood Pressure */}
              {metric.bloodPressure?.systolic && metric.bloodPressure?.diastolic && (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-danger-50 rounded-lg flex items-center justify-center">
                    <FiHeart className="w-5 h-5 text-danger-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Blood Pressure</p>
                    <p className="text-sm font-semibold text-gray-900">
                      {formatBloodPressure(
                        metric.bloodPressure.systolic,
                        metric.bloodPressure.diastolic
                      )}
                    </p>
                  </div>
                </div>
              )}

              {/* Heart Rate */}
              {metric.heartRate?.value && (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-danger-50 rounded-lg flex items-center justify-center">
                    <FiHeart className="w-5 h-5 text-danger-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Heart Rate</p>
                    <p className="text-sm font-semibold text-gray-900">
                      {metric.heartRate.value} {metric.heartRate.unit}
                    </p>
                  </div>
                </div>
              )}

              {/* Blood Sugar */}
              {metric.bloodSugar?.value && (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-warning-50 rounded-lg flex items-center justify-center">
                    <FiDroplet className="w-5 h-5 text-warning-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">
                      Blood Sugar ({metric.bloodSugar.type})
                    </p>
                    <p className="text-sm font-semibold text-gray-900">
                      {metric.bloodSugar.value} {metric.bloodSugar.unit}
                    </p>
                  </div>
                </div>
              )}

              {/* Temperature */}
              {metric.temperature?.value && (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-warning-50 rounded-lg flex items-center justify-center">
                    <FiThermometer className="w-5 h-5 text-warning-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Temperature</p>
                    <p className="text-sm font-semibold text-gray-900">
                      {metric.temperature.value} {metric.temperature.unit}
                    </p>
                  </div>
                </div>
              )}

              {/* Oxygen Level */}
              {metric.oxygenLevel?.value && (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center">
                    <FiActivity className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Oxygen Level</p>
                    <p className="text-sm font-semibold text-gray-900">
                      {metric.oxygenLevel.value} {metric.oxygenLevel.unit}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Notes */}
            {metric.notes && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Notes:</span> {metric.notes}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, metricId: null })}
        onConfirm={handleDeleteConfirm}
        title="Delete Health Metric"
        message="Are you sure you want to delete this health metric? This action cannot be undone."
        confirmText="Delete"
        variant="danger"
      />
    </>
  );
};

export default HealthMetricList;