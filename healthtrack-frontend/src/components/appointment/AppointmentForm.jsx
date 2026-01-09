import React from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { appointmentSchema } from '@/utils/validators';
import { APPOINTMENT_TYPES } from '@/utils/constants';
import { FiX, FiSave, FiCalendar, FiClock, FiVideo, FiMapPin, FiUser } from 'react-icons/fi';
import { Spinner } from '../common/Loader';

const AppointmentForm = ({ initialData, onSubmit, onCancel, isSubmitting }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm({
    resolver: yupResolver(appointmentSchema),
    defaultValues: initialData || {
      doctorName: '',
      specialty: '',
      appointmentDate: '',
      appointmentTime: '',
      duration: 30,
      type: 'virtual',
      reason: '',
      notes: '',
      meetingLink: '',
    },
  });

  const watchType = watch('type');

  const handleFormSubmit = (data) => {
    const formattedData = {
      ...data,
      duration: parseInt(data.duration),
      meetingLink: data.type === 'virtual' ? data.meetingLink : '',
    };
    onSubmit(formattedData);
  };

  // Get minimum date (today)
  const today = new Date().toISOString().split('T')[0];

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Doctor Name */}
      <div>
        <label className="label">
          <FiUser className="w-4 h-4 inline mr-2" />
          Doctor Name *
        </label>
        <input
          type="text"
          {...register('doctorName')}
          placeholder="e.g., Dr. Sarah Johnson"
          className={`input ${errors.doctorName ? 'input-error' : ''}`}
        />
        {errors.doctorName && (
          <p className="mt-1 text-sm text-danger-600">{errors.doctorName.message}</p>
        )}
      </div>

      {/* Specialty */}
      <div>
        <label className="label">Specialty *</label>
        <input
          type="text"
          {...register('specialty')}
          placeholder="e.g., Cardiologist, General Physician"
          className={`input ${errors.specialty ? 'input-error' : ''}`}
        />
        {errors.specialty && (
          <p className="mt-1 text-sm text-danger-600">{errors.specialty.message}</p>
        )}
      </div>

      {/* Appointment Date & Time */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="label">
            <FiCalendar className="w-4 h-4 inline mr-2" />
            Appointment Date *
          </label>
          <input
            type="date"
            {...register('appointmentDate')}
            min={today}
            className={`input ${errors.appointmentDate ? 'input-error' : ''}`}
          />
          {errors.appointmentDate && (
            <p className="mt-1 text-sm text-danger-600">
              {errors.appointmentDate.message}
            </p>
          )}
        </div>

        <div>
          <label className="label">
            <FiClock className="w-4 h-4 inline mr-2" />
            Appointment Time *
          </label>
          <input
            type="time"
            {...register('appointmentTime')}
            className={`input ${errors.appointmentTime ? 'input-error' : ''}`}
          />
          {errors.appointmentTime && (
            <p className="mt-1 text-sm text-danger-600">
              {errors.appointmentTime.message}
            </p>
          )}
        </div>
      </div>

      {/* Duration & Type */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="label">Duration (minutes)</label>
          <select {...register('duration')} className="input">
            <option value="15">15 minutes</option>
            <option value="30">30 minutes</option>
            <option value="45">45 minutes</option>
            <option value="60">1 hour</option>
            <option value="90">1.5 hours</option>
            <option value="120">2 hours</option>
          </select>
        </div>

        <div>
          <label className="label">Appointment Type *</label>
          <select
            {...register('type')}
            className={`input ${errors.type ? 'input-error' : ''}`}
          >
            {APPOINTMENT_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
          {errors.type && (
            <p className="mt-1 text-sm text-danger-600">{errors.type.message}</p>
          )}
        </div>
      </div>

      {/* Meeting Link (for virtual appointments) */}
      {watchType === 'virtual' && (
        <div>
          <label className="label">
            <FiVideo className="w-4 h-4 inline mr-2" />
            Meeting Link
          </label>
          <input
            type="url"
            {...register('meetingLink')}
            placeholder="https://meet.google.com/abc-defg-hij"
            className={`input ${errors.meetingLink ? 'input-error' : ''}`}
          />
          {errors.meetingLink && (
            <p className="mt-1 text-sm text-danger-600">
              {errors.meetingLink.message}
            </p>
          )}
          <p className="mt-1 text-xs text-gray-500">
            Zoom, Google Meet, or any video conferencing link
          </p>
        </div>
      )}

      {/* Location (for in-person appointments) */}
      {watchType === 'in-person' && (
        <div>
          <label className="label">
            <FiMapPin className="w-4 h-4 inline mr-2" />
            Location
          </label>
          <input
            type="text"
            placeholder="Hospital/Clinic address"
            className="input"
          />
          <p className="mt-1 text-xs text-gray-500">
            Enter the hospital or clinic address
          </p>
        </div>
      )}

      {/* Reason */}
      <div>
        <label className="label">Reason for Visit *</label>
        <input
          type="text"
          {...register('reason')}
          placeholder="e.g., Regular checkup, Follow-up, New symptoms"
          className={`input ${errors.reason ? 'input-error' : ''}`}
        />
        {errors.reason && (
          <p className="mt-1 text-sm text-danger-600">{errors.reason.message}</p>
        )}
      </div>

      {/* Notes */}
      <div>
        <label className="label">Notes (Optional)</label>
        <textarea
          {...register('notes')}
          rows="3"
          placeholder="Any additional notes or symptoms to discuss..."
          className="input resize-none"
        />
      </div>

      {/* Info Box */}
      <div className="p-4 bg-primary-50 border border-primary-200 rounded-lg">
        <p className="text-sm text-primary-800">
          <strong>Reminder:</strong> You'll receive an email reminder 24 hours before
          your appointment.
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
              {initialData ? 'Update' : 'Book'} Appointment
            </>
          )}
        </button>
      </div>
    </form>
  );
};

export default AppointmentForm;