const moment = require('moment');

// Format date to readable string
const formatDate = (date) => {
  return moment(date).format('MMMM DD, YYYY');
};

// Format date and time
const formatDateTime = (date) => {
  return moment(date).format('MMMM DD, YYYY hh:mm A');
};

// Get date range for filtering
const getDateRange = (period) => {
  const endDate = new Date();
  let startDate = new Date();

  switch (period) {
    case 'week':
      startDate.setDate(startDate.getDate() - 7);
      break;
    case 'month':
      startDate.setMonth(startDate.getMonth() - 1);
      break;
    case 'quarter':
      startDate.setMonth(startDate.getMonth() - 3);
      break;
    case 'year':
      startDate.setFullYear(startDate.getFullYear() - 1);
      break;
    default:
      startDate.setDate(startDate.getDate() - 30);
  }

  return { startDate, endDate };
};

// Check if date is today
const isToday = (date) => {
  return moment(date).isSame(moment(), 'day');
};

// Check if date is in the past
const isPast = (date) => {
  return moment(date).isBefore(moment(), 'day');
};

// Check if date is in the future
const isFuture = (date) => {
  return moment(date).isAfter(moment(), 'day');
};

// Get days between two dates
const getDaysBetween = (startDate, endDate) => {
  return moment(endDate).diff(moment(startDate), 'days');
};

// Add days to a date
const addDays = (date, days) => {
  return moment(date).add(days, 'days').toDate();
};

// Subtract days from a date
const subtractDays = (date, days) => {
  return moment(date).subtract(days, 'days').toDate();
};

// Get start of day
const getStartOfDay = (date) => {
  return moment(date).startOf('day').toDate();
};

// Get end of day
const getEndOfDay = (date) => {
  return moment(date).endOf('day').toDate();
};

// Calculate age from date of birth
const calculateAge = (dateOfBirth) => {
  return moment().diff(moment(dateOfBirth), 'years');
};

module.exports = {
  formatDate,
  formatDateTime,
  getDateRange,
  isToday,
  isPast,
  isFuture,
  getDaysBetween,
  addDays,
  subtractDays,
  getStartOfDay,
  getEndOfDay,
  calculateAge,
};