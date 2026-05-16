/**
 * Compute available slots for a doctor on a given date.
 *
 * Doctors store rules: `availability` is an array of weekly windows
 * (dayOfWeek + startTime + endTime) and `slotDurationMinutes`. We enumerate
 * the windows for the requested date, slice them into slots of the doctor's
 * duration, then subtract any already-booked appointment times for that
 * doctor on that date.
 *
 * Returned slots are HH:MM strings.
 */

const Appointment = require('../models/Appointment');

const pad = (n) => String(n).padStart(2, '0');
const fmt = (mins) => `${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`;
const toMinutes = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

const generateSlotsFor = (doctor, date) => {
  const dow = date.getDay();
  const windows = (doctor.availability || []).filter(
    (a) => a.dayOfWeek === dow
  );
  const duration = doctor.slotDurationMinutes || 30;
  const slots = [];
  for (const w of windows) {
    for (let t = toMinutes(w.startTime); t + duration <= toMinutes(w.endTime); t += duration) {
      slots.push(fmt(t));
    }
  }
  return slots;
};

const getAvailableSlots = async (doctor, dateInput) => {
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return [];

  const dayStart = new Date(date);
  dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(dayStart);
  dayEnd.setHours(23, 59, 59, 999);

  // If the requested day is today, drop slots that have already passed
  const now = new Date();
  const isToday =
    dayStart.toDateString() === now.toDateString();
  const nowMins = isToday ? now.getHours() * 60 + now.getMinutes() : -1;

  const candidates = generateSlotsFor(doctor, dayStart).filter((slot) => {
    if (!isToday) return true;
    return toMinutes(slot) > nowMins;
  });

  if (!candidates.length) return [];

  const booked = await Appointment.find({
    doctor: doctor._id,
    appointmentDate: { $gte: dayStart, $lte: dayEnd },
    status: { $ne: 'cancelled' },
  }).select('appointmentTime');

  const bookedSet = new Set(booked.map((b) => b.appointmentTime));
  return candidates.filter((slot) => !bookedSet.has(slot));
};

module.exports = { getAvailableSlots, generateSlotsFor };
