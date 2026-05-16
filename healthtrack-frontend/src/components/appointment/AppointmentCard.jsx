import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiCalendar,
  FiClock,
  FiVideo,
  FiMapPin,
  FiUser,
  FiEdit,
  FiTrash2,
  FiXCircle,
  FiExternalLink,
} from 'react-icons/fi';
import { formatDate } from '@/utils/formatters';

// How long before the start the room opens. Matches the backend constant.
const JOIN_BEFORE_MIN = 15;
const JOIN_AFTER_MIN = 60;

// Combines the appointment date with "HH:MM" string and returns a Date.
const combineDateTime = (date, hhmm) => {
  if (!date || !hhmm) return null;
  const d = new Date(date);
  const [h, m] = String(hhmm).split(':').map(Number);
  d.setHours(0, 0, 0, 0);
  d.setMinutes((h || 0) * 60 + (m || 0));
  return d;
};

const AppointmentCard = ({ appointment, onEdit, onDelete, onCancel }) => {
  const statusColors = {
    scheduled: {
      bg: 'bg-primary-50',
      text: 'text-primary-700',
      border: 'border-primary-200',
      badge: 'badge-info',
    },
    completed: {
      bg: 'bg-success-50',
      text: 'text-success-700',
      border: 'border-success-200',
      badge: 'badge-success',
    },
    cancelled: {
      bg: 'bg-danger-50',
      text: 'text-danger-700',
      border: 'border-danger-200',
      badge: 'badge-danger',
    },
    'no-show': {
      bg: 'bg-warning-50',
      text: 'text-warning-700',
      border: 'border-warning-200',
      badge: 'badge-warning',
    },
  };

  const { bg, text, border, badge } = statusColors[appointment.status] || statusColors.scheduled;

  const isPast = new Date(appointment.appointmentDate) < new Date();
  const canCancel = appointment.status === 'scheduled' && !isPast;

  // Tick once a minute so the join-call countdown updates live without
  // re-fetching the list.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);

  // Virtual + scheduled appointments get the live-aware join button. We
  // compute the open/close window client-side from the appointment timestamps.
  const startsAt = combineDateTime(
    appointment.appointmentDate,
    appointment.appointmentTime
  );
  const showTeleconsult =
    appointment.type === 'virtual' &&
    appointment.status === 'scheduled' &&
    startsAt;

  let teleState = 'hidden';
  let minutesUntilOpen = 0;
  if (showTeleconsult) {
    const opens = startsAt.getTime() - JOIN_BEFORE_MIN * 60_000;
    const closes = startsAt.getTime() + JOIN_AFTER_MIN * 60_000;
    if (now < opens) {
      teleState = 'pending';
      minutesUntilOpen = Math.ceil((opens - now) / 60_000);
    } else if (now <= closes) {
      teleState = 'open';
    } else {
      teleState = 'expired';
    }
  }

  return (
    <div className={`card hover:shadow-card-hover transition-shadow duration-200 border ${border}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-3 flex-1">
          <div className={`w-12 h-12 ${bg} rounded-lg flex items-center justify-center`}>
            <FiCalendar className={`w-6 h-6 ${text}`} />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-lg font-semibold text-gray-900 truncate">
                {appointment.doctorName}
              </h3>
              <span className={`badge ${badge}`}>
                {appointment.status}
              </span>
            </div>
            <p className="text-sm text-gray-600">{appointment.specialty}</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {canCancel && (
            <button
              onClick={() => onCancel(appointment)}
              className="p-2 rounded-lg hover:bg-warning-50 transition-colors"
              aria-label="Cancel appointment"
              title="Cancel appointment"
            >
              <FiXCircle className="w-4 h-4 text-warning-600" />
            </button>
          )}
          {appointment.status === 'scheduled' && (
            <button
              onClick={() => onEdit(appointment)}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              aria-label="Edit appointment"
            >
              <FiEdit className="w-4 h-4 text-gray-600" />
            </button>
          )}
          <button
            onClick={() => onDelete(appointment)}
            className="p-2 rounded-lg hover:bg-danger-50 transition-colors"
            aria-label="Delete appointment"
          >
            <FiTrash2 className="w-4 h-4 text-danger-600" />
          </button>
        </div>
      </div>

      {/* Date, Time, and Type */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <FiCalendar className="w-4 h-4 text-gray-400" />
          <span className="font-medium">
            {formatDate(appointment.appointmentDate, 'MMM dd, yyyy')}
          </span>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-600">
          <FiClock className="w-4 h-4 text-gray-400" />
          <span className="font-medium">
            {appointment.appointmentTime} ({appointment.duration} min)
          </span>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-600">
          {appointment.type === 'virtual' ? (
            <>
              <FiVideo className="w-4 h-4 text-gray-400" />
              <span className="font-medium">Virtual</span>
            </>
          ) : (
            <>
              <FiMapPin className="w-4 h-4 text-gray-400" />
              <span className="font-medium">In-Person</span>
            </>
          )}
        </div>
      </div>

      {/* Reason */}
      <div className="mb-3">
        <p className="text-sm text-gray-700">
          <span className="font-medium">Reason:</span> {appointment.reason}
        </p>
      </div>

      {/* Notes */}
      {appointment.notes && (
        <div className="p-3 bg-gray-50 rounded-lg mb-3">
          <p className="text-sm text-gray-700">
            <span className="font-medium">Notes:</span> {appointment.notes}
          </p>
        </div>
      )}

      {/* Teleconsult join controls — live-aware */}
      {showTeleconsult && (
        <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-3 flex-wrap">
          {teleState === 'open' && (
            <Link
              to={`/teleconsult/${appointment._id}`}
              className="inline-flex items-center gap-2 btn btn-primary btn-sm"
            >
              <FiVideo className="w-4 h-4" />
              <span>Join call</span>
            </Link>
          )}
          {teleState === 'pending' && (
            <span className="inline-flex items-center gap-2 text-sm text-gray-500">
              <FiClock className="w-4 h-4" />
              Room opens in {minutesUntilOpen} min
            </span>
          )}
          {teleState === 'expired' && (
            <span className="inline-flex items-center gap-2 text-sm text-gray-400">
              <FiClock className="w-4 h-4" />
              Join window has closed
            </span>
          )}
          {appointment.meetingLink && teleState === 'open' && (
            <a
              href={appointment.meetingLink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-gray-500 hover:text-gray-700 inline-flex items-center gap-1"
            >
              Open in new tab <FiExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      )}
    </div>
  );
};

export default AppointmentCard;