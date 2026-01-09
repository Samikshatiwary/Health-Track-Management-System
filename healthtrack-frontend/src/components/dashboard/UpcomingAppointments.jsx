import React from 'react';
import { Link } from 'react-router-dom';
import { FiCalendar, FiClock, FiVideo, FiMapPin } from 'react-icons/fi';
import { formatDate } from '@/utils/formatters';
import EmptyState from '../common/EmptyState';

const UpcomingAppointments = ({ appointments, loading = false }) => {
  if (loading) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Upcoming Appointments
        </h3>
        <div className="space-y-3">
          {[...Array(3)].map((_, index) => (
            <div key={index} className="p-4 border border-gray-200 rounded-lg animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-2/3 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">
          Upcoming Appointments
        </h3>
        <Link
          to="/appointments"
          className="text-sm text-primary-600 hover:text-primary-700 font-medium"
        >
          View All
        </Link>
      </div>

      {!appointments || appointments.length === 0 ? (
        <EmptyState
          icon={FiCalendar}
          title="No upcoming appointments"
          description="Book your first appointment with a doctor"
          actionLabel="Book Appointment"
          onAction={() => (window.location.href = '/appointments?action=add')}
        />
      ) : (
        <div className="space-y-3">
          {appointments.slice(0, 3).map((appointment) => (
            <div
              key={appointment._id}
              className="p-4 border border-gray-200 rounded-lg hover:border-primary-300 hover:shadow-sm transition-all duration-200"
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h4 className="text-sm font-semibold text-gray-900">
                    {appointment.doctorName}
                  </h4>
                  <p className="text-xs text-gray-600">{appointment.specialty}</p>
                </div>
                <span
                  className={`badge ${
                    appointment.type === 'virtual' ? 'badge-info' : 'badge-success'
                  }`}
                >
                  {appointment.type === 'virtual' ? (
                    <FiVideo className="w-3 h-3 mr-1" />
                  ) : (
                    <FiMapPin className="w-3 h-3 mr-1" />
                  )}
                  {appointment.type}
                </span>
              </div>

              <div className="flex items-center gap-4 text-xs text-gray-600">
                <div className="flex items-center gap-1">
                  <FiCalendar className="w-3 h-3" />
                  <span>{formatDate(appointment.appointmentDate, 'MMM dd, yyyy')}</span>
                </div>
                <div className="flex items-center gap-1">
                  <FiClock className="w-3 h-3" />
                  <span>{appointment.appointmentTime}</span>
                </div>
              </div>

              {appointment.meetingLink && (
                <a
                  href={appointment.meetingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 text-xs text-primary-600 hover:text-primary-700 font-medium inline-flex items-center gap-1"
                >
                  Join Meeting →
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UpcomingAppointments;