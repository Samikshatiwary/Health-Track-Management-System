import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { healthRecordSchema } from '@/utils/validators';
import { RECORD_TYPES } from '@/utils/constants';
import { FiX, FiSave, FiUpload, FiFile, FiTrash2 } from 'react-icons/fi';
import { Spinner } from '../common/Loader';
import FileUpload from './FileUpload';

const RecordForm = ({ initialData, onSubmit, onCancel, isSubmitting }) => {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [existingFiles, setExistingFiles] = useState(
    initialData?.files || []
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm({
    resolver: yupResolver(healthRecordSchema),
    defaultValues: initialData || {
      title: '',
      type: 'prescription',
      date: new Date().toISOString().split('T')[0],
      description: '',
      doctorName: '',
      facility: '',
      tags: '',
    },
  });

  const handleFormSubmit = (data) => {
    const formattedData = {
      ...data,
      date: new Date(data.date).toISOString(),
      tags: data.tags ? data.tags.split(',').map((tag) => tag.trim()) : [],
      files: selectedFiles,
      existingFiles: existingFiles,
    };
    onSubmit(formattedData);
  };

  const handleFilesSelected = (files) => {
    setSelectedFiles(files);
  };

  const handleRemoveExistingFile = (index) => {
    setExistingFiles(existingFiles.filter((_, i) => i !== index));
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Title */}
      <div>
        <label className="label">Title *</label>
        <input
          type="text"
          {...register('title')}
          placeholder="e.g., Blood Test Results - Jan 2024"
          className={`input ${errors.title ? 'input-error' : ''}`}
        />
        {errors.title && (
          <p className="mt-1 text-sm text-danger-600">{errors.title.message}</p>
        )}
      </div>

      {/* Type & Date */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="label">Type *</label>
          <select
            {...register('type')}
            className={`input ${errors.type ? 'input-error' : ''}`}
          >
            {RECORD_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
          {errors.type && (
            <p className="mt-1 text-sm text-danger-600">{errors.type.message}</p>
          )}
        </div>

        <div>
          <label className="label">Date *</label>
          <input
            type="date"
            {...register('date')}
            max={new Date().toISOString().split('T')[0]}
            className={`input ${errors.date ? 'input-error' : ''}`}
          />
          {errors.date && (
            <p className="mt-1 text-sm text-danger-600">{errors.date.message}</p>
          )}
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="label">
          Description
          <span className="text-xs text-gray-500 ml-2">(Optional)</span>
        </label>
        <textarea
          {...register('description')}
          rows="3"
          placeholder="Any additional details about this record..."
          className="input resize-none"
        />
      </div>

      {/* Doctor Name & Facility */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="label">
            Doctor Name
            <span className="text-xs text-gray-500 ml-2">(Optional)</span>
          </label>
          <input
            type="text"
            {...register('doctorName')}
            placeholder="e.g., Dr. Sarah Johnson"
            className="input"
          />
        </div>

        <div>
          <label className="label">
            Facility
            <span className="text-xs text-gray-500 ml-2">(Optional)</span>
          </label>
          <input
            type="text"
            {...register('facility')}
            placeholder="e.g., City Hospital"
            className="input"
          />
        </div>
      </div>

      {/* Tags */}
      <div>
        <label className="label">
          Tags
          <span className="text-xs text-gray-500 ml-2">
            (Optional - separate with commas)
          </span>
        </label>
        <input
          type="text"
          {...register('tags')}
          placeholder="e.g., routine checkup, blood work, cardiology"
          className="input"
        />
        <p className="mt-1 text-xs text-gray-500">
          Tags help you organize and search your records
        </p>
      </div>

      {/* Existing Files (for edit mode) */}
      {existingFiles.length > 0 && (
        <div>
          <label className="label">Existing Files</label>
          <div className="space-y-2">
            {existingFiles.map((file, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <FiFile className="w-5 h-5 text-gray-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {file.fileName}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatFileSize(file.fileSize)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveExistingFile(index)}
                  className="p-2 rounded-lg hover:bg-danger-50 transition-colors flex-shrink-0"
                  aria-label="Remove file"
                >
                  <FiTrash2 className="w-4 h-4 text-danger-600" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* File Upload */}
      <div>
        <label className="label">
          Upload Files
          <span className="text-xs text-gray-500 ml-2">
            (Optional - Max 5 files, 10MB each)
          </span>
        </label>
        <FileUpload
          onFilesSelected={handleFilesSelected}
          maxFiles={5}
          maxSize={10 * 1024 * 1024} // 10MB
        />
      </div>

      {/* Info Box */}
      <div className="p-4 bg-primary-50 border border-primary-200 rounded-lg">
        <p className="text-sm text-primary-900">
          <span className="font-medium">Supported file types:</span> Images
          (JPEG, PNG, GIF), Documents (PDF, DOC, DOCX)
        </p>
      </div>

      {/* Form Actions */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
        <button
          type="button"
          onClick={onCancel}
          className="btn btn-secondary"
          disabled={isSubmitting}
        >
          <FiX className="w-4 h-4 mr-2" />
          Cancel
        </button>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Spinner className="mr-2" />
              Saving...
            </>
          ) : (
            <>
              <FiSave className="w-4 h-4 mr-2" />
              {initialData ? 'Update' : 'Save'} Record
            </>
          )}
        </button>
      </div>
    </form>
  );
};

export default RecordForm;