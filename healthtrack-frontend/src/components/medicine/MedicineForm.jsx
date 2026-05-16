import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { medicineSchema } from '@/utils/validators';
import { MEDICINE_FREQUENCY } from '@/utils/constants';
import { FiX, FiSave, FiPlus, FiTrash2, FiClock } from 'react-icons/fi';
import { Spinner } from '../common/Loader';
import InteractionWarningList from './InteractionWarningList';
import { previewInteractions } from '@/api/medicines.api';

const MedicineForm = ({ initialData, onSubmit, onCancel, isSubmitting }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    watch,
    setValue,
  } = useForm({
    resolver: yupResolver(medicineSchema),
    defaultValues: initialData || {
      name: '',
      dosage: '',
      frequency: 'once-daily',
      timings: ['08:00'],
      startDate: new Date().toISOString().split('T')[0],
      endDate: '',
      instructions: '',
      prescribedBy: '',
      reminderEnabled: true,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'timings',
  });

  const watchFrequency = watch('frequency');
  const watchName = watch('name');

  const [interactionWarnings, setInteractionWarnings] = useState([]);
  const [interactionLoading, setInteractionLoading] = useState(false);

  // Debounced live interaction check as the user types the medicine name.
  // Excludes the current medicine when editing so it doesn't compare to itself.
  useEffect(() => {
    const trimmed = (watchName || '').trim();
    if (trimmed.length < 3) {
      setInteractionWarnings([]);
      return;
    }
    setInteractionLoading(true);
    const handle = setTimeout(async () => {
      try {
        const response = await previewInteractions(
          trimmed,
          initialData?._id
        );
        setInteractionWarnings(response.data || []);
      } catch (error) {
        setInteractionWarnings([]);
      } finally {
        setInteractionLoading(false);
      }
    }, 500);
    return () => clearTimeout(handle);
  }, [watchName, initialData?._id]);

  // Auto-populate timings based on frequency
  useEffect(() => {
    if (!initialData) {
      const defaultTimings = {
        'once-daily': ['08:00'],
        'twice-daily': ['08:00', '20:00'],
        'thrice-daily': ['08:00', '14:00', '20:00'],
        'four-times-daily': ['08:00', '12:00', '16:00', '20:00'],
      };

      if (defaultTimings[watchFrequency]) {
        setValue('timings', defaultTimings[watchFrequency]);
      }
    }
  }, [watchFrequency, setValue, initialData]);

  const handleFormSubmit = (data) => {
    const formattedData = {
      ...data,
      timings: data.timings.filter((time) => time), // Remove empty timings
      endDate: data.endDate || null,
    };
    onSubmit(formattedData);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Medicine Name */}
      <div>
        <label className="label">Medicine Name *</label>
        <input
          type="text"
          {...register('name')}
          placeholder="e.g., Aspirin, Ibuprofen"
          className={`input ${errors.name ? 'input-error' : ''}`}
        />
        {errors.name && (
          <p className="mt-1 text-sm text-danger-600">{errors.name.message}</p>
        )}
        {interactionLoading && (
          <p className="mt-2 text-xs text-gray-500">Checking interactions…</p>
        )}
        {!interactionLoading && interactionWarnings.length > 0 && (
          <InteractionWarningList
            className="mt-3"
            title="Possible interactions with current medicines"
            warnings={interactionWarnings}
            describePair={(w) =>
              `${w.drugA || w.ingredientA} + ${w.againstMedicineName}`
            }
          />
        )}
      </div>

      {/* Dosage */}
      <div>
        <label className="label">Dosage *</label>
        <input
          type="text"
          {...register('dosage')}
          placeholder="e.g., 500mg, 2 tablets"
          className={`input ${errors.dosage ? 'input-error' : ''}`}
        />
        {errors.dosage && (
          <p className="mt-1 text-sm text-danger-600">{errors.dosage.message}</p>
        )}
      </div>

      {/* Frequency */}
      <div>
        <label className="label">Frequency *</label>
        <select
          {...register('frequency')}
          className={`input ${errors.frequency ? 'input-error' : ''}`}
        >
          {MEDICINE_FREQUENCY.map((freq) => (
            <option key={freq.value} value={freq.value}>
              {freq.label}
            </option>
          ))}
        </select>
        {errors.frequency && (
          <p className="mt-1 text-sm text-danger-600">
            {errors.frequency.message}
          </p>
        )}
      </div>

      {/* Timings */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="label mb-0">Timings</label>
          <button
            type="button"
            onClick={() => append('')}
            className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
          >
            <FiPlus className="w-4 h-4" />
            Add Time
          </button>
        </div>

        <div className="space-y-2">
          {fields.map((field, index) => (
            <div key={field.id} className="flex items-center gap-2">
              <div className="relative flex-1">
                <FiClock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="time"
                  {...register(`timings.${index}`)}
                  className="input pl-10"
                />
              </div>
              {fields.length > 1 && (
                <button
                  type="button"
                  onClick={() => remove(index)}
                  className="p-2 rounded-lg hover:bg-danger-50 transition-colors"
                  aria-label="Remove timing"
                >
                  <FiTrash2 className="w-4 h-4 text-danger-600" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Start Date & End Date */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="label">Start Date *</label>
          <input
            type="date"
            {...register('startDate')}
            className={`input ${errors.startDate ? 'input-error' : ''}`}
          />
          {errors.startDate && (
            <p className="mt-1 text-sm text-danger-600">
              {errors.startDate.message}
            </p>
          )}
        </div>

        <div>
          <label className="label">End Date (Optional)</label>
          <input
            type="date"
            {...register('endDate')}
            className={`input ${errors.endDate ? 'input-error' : ''}`}
            min={watch('startDate')}
          />
          {errors.endDate && (
            <p className="mt-1 text-sm text-danger-600">
              {errors.endDate.message}
            </p>
          )}
          <p className="mt-1 text-xs text-gray-500">
            Leave empty for ongoing medication
          </p>
        </div>
      </div>

      {/* Instructions */}
      <div>
        <label className="label">Instructions</label>
        <textarea
          {...register('instructions')}
          rows="3"
          placeholder="e.g., Take with food, Avoid alcohol"
          className="input resize-none"
        />
      </div>

      {/* Prescribed By */}
      <div>
        <label className="label">Prescribed By</label>
        <input
          type="text"
          {...register('prescribedBy')}
          placeholder="e.g., Dr. John Smith"
          className="input"
        />
      </div>

      {/* Reminder Toggle */}
      <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
        <input
          type="checkbox"
          id="reminderEnabled"
          {...register('reminderEnabled')}
          className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
        />
        <label htmlFor="reminderEnabled" className="text-sm text-gray-700 cursor-pointer">
          Enable email reminders for this medicine
        </label>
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
              {initialData ? 'Update' : 'Add'} Medicine
            </>
          )}
        </button>
      </div>
    </form>
  );
};

export default MedicineForm;