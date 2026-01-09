import React from 'react';
import {
  FiFolder,
  FiEdit,
  FiTrash2,
  FiCalendar,
  FiUser,
  FiMapPin,
  FiFile,
  FiImage,
  FiFileText,
  FiDownload,
  FiExternalLink,
  FiTag,
} from 'react-icons/fi';
import { formatDate } from '@/utils/formatters';
import { RECORD_TYPES } from '@/utils/constants';

const RecordCard = ({
  record,
  onEdit,
  onDelete,
  onViewFile,
  showActions = true,
}) => {
  // Get record type configuration
  const getRecordTypeConfig = (type) => {
    const config = RECORD_TYPES.find((t) => t.value === type);
    return config || RECORD_TYPES[0];
  };

  const typeConfig = getRecordTypeConfig(record.type);

  // Get file icon based on file type
  const getFileIcon = (fileType) => {
    if (fileType.startsWith('image/')) return FiImage;
    if (fileType === 'application/pdf') return FiFileText;
    return FiFile;
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const typeColorClasses = {
    prescription: 'bg-primary-50 text-primary-600',
    'lab-report': 'bg-success-50 text-success-600',
    'medical-report': 'bg-warning-50 text-warning-600',
    'x-ray': 'bg-danger-50 text-danger-600',
    scan: 'bg-purple-50 text-purple-600',
    other: 'bg-gray-50 text-gray-600',
  };

  const colorClass = typeColorClasses[record.type] || typeColorClasses.other;

  return (
    <div className="card hover:shadow-card-hover transition-shadow duration-200">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-3 flex-1">
          <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${colorClass}`}>
            <FiFolder className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-900 truncate">
              {record.title}
            </h3>
            <p className="text-sm text-gray-600 mt-1">{typeConfig.label}</p>
          </div>
        </div>

        {showActions && (
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={() => onEdit(record)}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              aria-label="Edit record"
            >
              <FiEdit className="w-4 h-4 text-gray-600" />
            </button>
            <button
              onClick={() => onDelete(record._id)}
              className="p-2 rounded-lg hover:bg-danger-50 transition-colors"
              aria-label="Delete record"
            >
              <FiTrash2 className="w-4 h-4 text-danger-600" />
            </button>
          </div>
        )}
      </div>

      {/* Date */}
      <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
        <FiCalendar className="w-4 h-4 flex-shrink-0" />
        <span>{formatDate(record.date, 'MMM dd, yyyy')}</span>
      </div>

      {/* Description */}
      {record.description && (
        <div className="p-3 bg-gray-50 rounded-lg mb-4">
          <p className="text-sm text-gray-700">{record.description}</p>
        </div>
      )}

      {/* Doctor & Facility */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
        {record.doctorName && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <FiUser className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">{record.doctorName}</span>
          </div>
        )}
        {record.facility && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <FiMapPin className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">{record.facility}</span>
          </div>
        )}
      </div>

      {/* Tags */}
      {record.tags && record.tags.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap mb-4">
          <FiTag className="w-4 h-4 text-gray-400 flex-shrink-0" />
          {record.tags.map((tag, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs font-medium"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Files */}
      {record.files && record.files.length > 0 && (
        <div className="pt-4 border-t border-gray-200">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-gray-700">
              Attached Files ({record.files.length})
            </p>
          </div>
          <div className="space-y-2">
            {record.files.map((file, index) => {
              const FileIcon = getFileIcon(file.fileType);
              return (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <FileIcon className="w-5 h-5 text-gray-400 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {file.fileName}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatFileSize(file.fileSize)}
                      </p>
                    </div>
                  </div>
                  <a
                    href={file.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-lg hover:bg-primary-50 transition-colors flex-shrink-0"
                    aria-label="View file"
                  >
                    <FiExternalLink className="w-4 h-4 text-primary-600" />
                  </a>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default RecordCard;