import React, { useState } from 'react';
import { FiPackage, FiCheck, FiClock, FiAlertCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';

const TodaysMedicineCard = ({ medicine, onMarkTaken }) => {
  const [isTaken, setIsTaken] = useState(false);
  const [isMarking, setIsMarking] = useState(false);

  const handleMarkTaken = async () => {
    setIsMarking(true);
    try {
      await onMarkTaken(medicine._id);
      setIsTaken(true);
      toast.success(`${medicine.name} marked as taken!`);
    } catch (error) {
      toast.error('Failed to mark as taken');
    } finally {
      setIsMarking(false);
    }
  };

  return (
    <div
      className={`
        p-4 border rounded-lg transition-all duration-200
        ${
          isTaken
            ? 'border-success-200 bg-success-50'
            : 'border-gray-200 hover:border-primary-300 hover:shadow-sm'
        }
      `}
    >
      <div className="flex items-start justify-between gap-3">
        {/* Medicine Info */}
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div
            className={`
              w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0
              ${isTaken ? 'bg-success-100' : 'bg-success-50'}
            `}
          >
            {isTaken ? (
              <FiCheck className="w-5 h-5 text-success-600" />
            ) : (
              <FiPackage className="w-5 h-5 text-success-600" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-semibold text-gray-900 truncate mb-1">
              {medicine.name}
            </h4>
            <p className="text-xs text-gray-600 mb-2">
              {medicine.dosage} • {medicine.frequency.replace('-', ' ')}
            </p>

            {/* Timings */}
            {medicine.timings && medicine.timings.length > 0 && (
              <div className="flex items-center gap-1 mb-2">
                <FiClock className="w-3 h-3 text-gray-400" />
                <span className="text-xs text-gray-500">
                  {medicine.timings.join(', ')}
                </span>
              </div>
            )}

            {/* Instructions */}
            {medicine.instructions && (
              <div className="flex items-start gap-1">
                <FiAlertCircle className="w-3 h-3 text-warning-600 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-gray-600">{medicine.instructions}</p>
              </div>
            )}
          </div>
        </div>

        {/* Action Button */}
        {!isTaken && (
          <button
            onClick={handleMarkTaken}
            disabled={isMarking}
            className="btn btn-sm btn-success flex items-center gap-1 flex-shrink-0"
          >
            <FiCheck className="w-4 h-4" />
            <span>{isMarking ? 'Marking...' : 'Taken'}</span>
          </button>
        )}

        {isTaken && (
          <div className="flex items-center gap-1 text-success-600 flex-shrink-0">
            <FiCheck className="w-4 h-4" />
            <span className="text-sm font-medium">Taken</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default TodaysMedicineCard;