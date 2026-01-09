import React, { useState } from 'react';
import { FiChevronLeft, FiChevronRight, FiCalendar } from 'react-icons/fi';
import { formatDate } from '@/utils/formatters';

const Calendar = ({ appointments = [], onDateSelect }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Get first day of month and number of days
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  // Generate calendar days
  const calendarDays = [];

  // Previous month days
  for (let i = firstDayOfMonth - 1; i >= 0; i--) {
    calendarDays.push({
      day: daysInPrevMonth - i,
      isCurrentMonth: false,
      date: new Date(year, month - 1, daysInPrevMonth - i),
    });
  }

  // Current month days
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push({
      day,
      isCurrentMonth: true,
      date: new Date(year, month, day),
    });
  }

  // Next month days to fill the grid
  const remainingDays = 42 - calendarDays.length;
  for (let day = 1; day <= remainingDays; day++) {
    calendarDays.push({
      day,
      isCurrentMonth: false,
      date: new Date(year, month + 1, day),
    });
  }

  // Check if date has appointments
  const hasAppointment = (date) => {
    return appointments.some(
      (apt) =>
        formatDate(apt.appointmentDate, 'yyyy-MM-dd') ===
        formatDate(date, 'yyyy-MM-dd')
    );
  };

  // Check if date is today
  const isToday = (date) => {
    const today = new Date();
    return formatDate(date, 'yyyy-MM-dd') === formatDate(today, 'yyyy-MM-dd');
  };

  // Navigate months
  const previousMonth = () => {
    setCurrentDate(new Date(year, month - 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="card">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <FiCalendar className="w-5 h-5" />
          Calendar
        </h3>
        <button onClick={goToToday} className="btn btn-sm btn-outline">
          Today
        </button>
      </div>

      {/* Month Navigation */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={previousMonth}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          aria-label="Previous month"
        >
          <FiChevronLeft className="w-5 h-5" />
        </button>

        <h4 className="text-lg font-semibold text-gray-900">
          {monthNames[month]} {year}
        </h4>

        <button
          onClick={nextMonth}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          aria-label="Next month"
        >
          <FiChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Day Names */}
      <div className="grid grid-cols-7 gap-2 mb-2">
        {dayNames.map((day) => (
          <div
            key={day}
            className="text-center text-xs font-semibold text-gray-600 py-2"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-2">
        {calendarDays.map((dayInfo, index) => {
          const hasApt = hasAppointment(dayInfo.date);
          const today = isToday(dayInfo.date);

          return (
            <button
              key={index}
              onClick={() => dayInfo.isCurrentMonth && onDateSelect(dayInfo.date)}
              disabled={!dayInfo.isCurrentMonth}
              className={`
                relative aspect-square p-2 rounded-lg text-sm font-medium
                transition-all duration-200
                ${
                  !dayInfo.isCurrentMonth
                    ? 'text-gray-300 cursor-not-allowed'
                    : 'text-gray-900 hover:bg-gray-100'
                }
                ${today ? 'bg-primary-100 text-primary-700 font-bold' : ''}
                ${hasApt ? 'ring-2 ring-success-500' : ''}
              `}
            >
              {dayInfo.day}
              {hasApt && (
                <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-success-600 rounded-full" />
              )}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-200 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-primary-100 rounded"></div>
          <span className="text-gray-600">Today</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 ring-2 ring-success-500 rounded"></div>
          <span className="text-gray-600">Has Appointment</span>
        </div>
      </div>
    </div>
  );
};

export default Calendar;