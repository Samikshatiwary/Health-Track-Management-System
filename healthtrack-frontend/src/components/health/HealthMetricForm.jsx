import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { healthMetricSchema } from '@/utils/validators';
import { FiX, FiSave } from 'react-icons/fi';
import { Spinner } from '../common/Loader';

const HealthMetricForm = ({ initialData, onSubmit, onCancel, isSubmitting }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm({
    resolver: yupResolver(healthMetricSchema),
    defaultValues: initialData || {
      date: new Date().toISOString().split('T')[0],
      weight: { value: '', unit: 'kg' },
      bloodPressure: { systolic: '', diastolic: '', unit: 'mmHg' },
      heartRate: { value: '', unit: 'bpm' },
      bloodSugar: { value: '', type: 'fasting', unit: 'mg/dL' },
      temperature: { value: '', unit: '°C' },
      oxygenLevel: { value: '', unit: '%' },
      notes: '',
    },
  });

  const handleFormSubmit = (data) => {
    // Clean up empty fields
    const cleanedData = {
      date: data.date,
      notes: data.notes,
    };

    if (data.weight?.value) {
      cleanedData.weight = {
        value: parseFloat(data.weight.value),
        unit: data.weight.unit,
      };
    }

    if (data.bloodPressure?.systolic && data.bloodPressure?.diastolic) {
      cleanedData.bloodPressure = {
        systolic: parseInt(data.bloodPressure.systolic),
        diastolic: parseInt(data.bloodPressure.diastolic),
        unit: data.bloodPressure.unit,
      };
    }

    if (data.heartRate?.value) {
      cleanedData.heartRate = {
        value: parseInt(data.heartRate.value),
        unit: data.heartRate.unit,
      };
    }

    if (data.bloodSugar?.value) {
      cleanedData.bloodSugar = {
        value: parseFloat(data.bloodSugar.value),
        type: data.bloodSugar.type,
        unit: data.bloodSugar.unit,
      };
    }

    if (data.temperature?.value) {
      cleanedData.temperature = {
        value: parseFloat(data.temperature.value),
        unit: data.temperature.unit,
      };
    }

    if (data.oxygenLevel?.value) {
      cleanedData.oxygenLevel = {
        value: parseFloat(data.oxygenLevel.value),
        unit: data.oxygenLevel.unit,
      };
    }

    onSubmit(cleanedData);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Date */}
      <div>
        <label className="label">Date *</label>
        <input
          type="date"
          {...register('date')}
          className={`input ${errors.date ? 'input-error' : ''}`}
          max={new Date().toISOString().split('T')[0]}
        />
        {errors.date && (
          <p className="mt-1 text-sm text-danger-600">{errors.date.message}</p>
        )}
      </div>

      {/* Weight */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="label">Weight (kg)</label>
          <input
            type="number"
            step="0.1"
            {...register('weight.value')}
            placeholder="70.5"
            className={`input ${errors.weight?.value ? 'input-error' : ''}`}
          />
          {errors.weight?.value && (
            <p className="mt-1 text-sm text-danger-600">
              {errors.weight.value.message}
            </p>
          )}
        </div>

        <div>
          <label className="label">Unit</label>
          <select {...register('weight.unit')} className="input">
            <option value="kg">Kilograms (kg)</option>
            <option value="lbs">Pounds (lbs)</option>
          </select>
        </div>
      </div>

      {/* Blood Pressure */}
      <div>
        <label className="label">Blood Pressure (mmHg)</label>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <input
              type="number"
              {...register('bloodPressure.systolic')}
              placeholder="Systolic (120)"
              className={`input ${
                errors.bloodPressure?.systolic ? 'input-error' : ''
              }`}
            />
            <p className="mt-1 text-xs text-gray-500">Systolic</p>
          </div>
          <div>
            <input
              type="number"
              {...register('bloodPressure.diastolic')}
              placeholder="Diastolic (80)"
              className={`input ${
                errors.bloodPressure?.diastolic ? 'input-error' : ''
              }`}
            />
            <p className="mt-1 text-xs text-gray-500">Diastolic</p>
          </div>
        </div>
        {(errors.bloodPressure?.systolic || errors.bloodPressure?.diastolic) && (
          <p className="mt-1 text-sm text-danger-600">
            Please enter valid blood pressure values
          </p>
        )}
      </div>

      {/* Heart Rate */}
      <div>
        <label className="label">Heart Rate (bpm)</label>
        <input
          type="number"
          {...register('heartRate.value')}
          placeholder="75"
          className={`input ${errors.heartRate?.value ? 'input-error' : ''}`}
        />
        {errors.heartRate?.value && (
          <p className="mt-1 text-sm text-danger-600">
            {errors.heartRate.value.message}
          </p>
        )}
      </div>

      {/* Blood Sugar */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="label">Blood Sugar (mg/dL)</label>
          <input
            type="number"
            step="0.1"
            {...register('bloodSugar.value')}
            placeholder="95"
            className={`input ${errors.bloodSugar?.value ? 'input-error' : ''}`}
          />
          {errors.bloodSugar?.value && (
            <p className="mt-1 text-sm text-danger-600">
              {errors.bloodSugar.value.message}
            </p>
          )}
        </div>

        <div>
          <label className="label">Type</label>
          <select {...register('bloodSugar.type')} className="input">
            <option value="fasting">Fasting</option>
            <option value="random">Random</option>
            <option value="post-meal">Post-Meal</option>
          </select>
        </div>
      </div>

      {/* Temperature */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="label">Temperature (°C)</label>
          <input
            type="number"
            step="0.1"
            {...register('temperature.value')}
            placeholder="98.6"
            className={`input ${errors.temperature?.value ? 'input-error' : ''}`}
          />
          {errors.temperature?.value && (
            <p className="mt-1 text-sm text-danger-600">
              {errors.temperature.value.message}
            </p>
          )}
        </div>

        <div>
          <label className="label">Oxygen Level (%)</label>
          <input
            type="number"
            {...register('oxygenLevel.value')}
            placeholder="98"
            min="0"
            max="100"
            className={`input ${errors.oxygenLevel?.value ? 'input-error' : ''}`}
          />
          {errors.oxygenLevel?.value && (
            <p className="mt-1 text-sm text-danger-600">
              {errors.oxygenLevel.value.message}
            </p>
          )}
        </div>
      </div>

      {/* Notes */}
      <div>
        <label className="label">Notes</label>
        <textarea
          {...register('notes')}
          rows="3"
          placeholder="Any additional notes about your health today..."
          className="input resize-none"
        />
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
              {initialData ? 'Update' : 'Save'} Metric
            </>
          )}
        </button>
      </div>
    </form>
  );
};

export default HealthMetricForm;