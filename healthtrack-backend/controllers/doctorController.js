const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const paginate = require('../utils/paginate');
const { getAvailableSlots } = require('../services/slotService');
const sendEmail = require('../services/emailService');

const SPECIALTIES = [
  'general-physician',
  'cardiology',
  'endocrinology',
  'diabetology',
  'gastroenterology',
  'dermatology',
  'orthopedics',
  'pediatrics',
  'gynecology',
  'neurology',
  'psychiatry',
  'pulmonology',
  'ent',
  'ophthalmology',
  'dentistry',
  'nephrology',
  'urology',
];

exports.listSpecialties = (req, res) => {
  res.json({ success: true, data: SPECIALTIES });
};

exports.listDoctors = async (req, res) => {
  try {
    const {
      specialty,
      city,
      mode,
      search,
      maxFee,
      minRating,
      page,
      limit,
    } = req.query;

    const query = { isActive: true };
    if (specialty) query.specialty = specialty;
    if (city) query.city = new RegExp(`^${city}$`, 'i');
    if (mode) query.modes = mode;
    if (maxFee) query.consultationFee = { $lte: Number(maxFee) };
    if (minRating) query.rating = { $gte: Number(minRating) };
    if (search) {
      const re = new RegExp(search, 'i');
      query.$or = [{ name: re }, { hospital: re }, { city: re }];
    }

    const { items, pagination } = await paginate(Doctor, query, {
      page,
      limit: limit || 20,
      sort: { rating: -1, reviewCount: -1 },
    });

    res.json({
      success: true,
      count: items.length,
      pagination,
      data: items,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ _id: req.params.id, isActive: true });
    if (!doctor) {
      return res
        .status(404)
        .json({ success: false, message: 'Doctor not found' });
    }
    res.json({ success: true, data: doctor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getDoctorSlots = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor || !doctor.isActive) {
      return res
        .status(404)
        .json({ success: false, message: 'Doctor not found' });
    }
    const date = req.query.date ? new Date(req.query.date) : new Date();
    const slots = await getAvailableSlots(doctor, date);
    res.json({
      success: true,
      data: {
        doctorId: doctor._id,
        date: date.toISOString().slice(0, 10),
        slotDurationMinutes: doctor.slotDurationMinutes,
        slots,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get slots for the next 7 days at once — used to render an availability
// preview on the doctor card.
exports.getDoctorWeekSlots = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor || !doctor.isActive) {
      return res
        .status(404)
        .json({ success: false, message: 'Doctor not found' });
    }
    const days = Math.min(Number(req.query.days || 7), 14);
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const result = [];
    for (let i = 0; i < days; i++) {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      const slots = await getAvailableSlots(doctor, d);
      result.push({
        date: d.toISOString().slice(0, 10),
        dayOfWeek: d.getDay(),
        slotCount: slots.length,
        slots: slots.slice(0, 6), // preview only
      });
    }

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// --- Booking ---
// Creates an Appointment scoped to the active profile.
exports.bookDoctor = async (req, res) => {
  try {
    const doctorId = req.params.id;
    const { date, time, type, reason, notes } = req.body;
    if (!date || !time || !reason) {
      return res.status(400).json({
        success: false,
        message: 'date, time, and reason are required',
      });
    }

    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isActive) {
      return res
        .status(404)
        .json({ success: false, message: 'Doctor not found' });
    }

    const requestedMode = type || (doctor.modes.includes('virtual') ? 'virtual' : 'in-person');
    if (!doctor.modes.includes(requestedMode)) {
      return res.status(400).json({
        success: false,
        message: `This doctor does not offer ${requestedMode} consultations`,
      });
    }

    const appointmentDate = new Date(date);
    if (Number.isNaN(appointmentDate.getTime())) {
      return res
        .status(400)
        .json({ success: false, message: 'Invalid date' });
    }

    // Verify the slot is still available
    const available = await getAvailableSlots(doctor, appointmentDate);
    if (!available.includes(time)) {
      return res.status(409).json({
        success: false,
        message:
          'This slot was just booked or is outside the doctor\'s availability. Please pick another slot.',
      });
    }

    const meetingLink =
      requestedMode === 'virtual'
        ? `https://meet.jit.si/healthtrack-${doctor._id}-${Date.now()}`
        : undefined;

    const appointment = await Appointment.create({
      profile: req.profile._id,
      user: req.user._id,
      doctor: doctor._id,
      doctorName: `${doctor.title} ${doctor.name}`,
      specialty: doctor.specialty,
      hospital: doctor.hospital,
      consultationFee: doctor.consultationFee,
      appointmentDate,
      appointmentTime: time,
      duration: doctor.slotDurationMinutes,
      type: requestedMode,
      reason,
      notes,
      meetingLink,
      status: 'scheduled',
    });

    // Best-effort confirmation email — failure here shouldn't block booking
    try {
      await sendEmail({
        email: req.user.email,
        subject: `Appointment confirmed with ${doctor.title} ${doctor.name}`,
        html: `
          <h2>Your appointment is booked</h2>
          <p>Hi ${req.user.name},</p>
          <ul>
            <li><strong>Doctor:</strong> ${doctor.title} ${doctor.name} (${doctor.specialty})</li>
            <li><strong>Hospital:</strong> ${doctor.hospital}, ${doctor.city}</li>
            <li><strong>Date:</strong> ${appointmentDate.toDateString()}</li>
            <li><strong>Time:</strong> ${time}</li>
            <li><strong>Mode:</strong> ${requestedMode}</li>
            <li><strong>Fee:</strong> ₹${doctor.consultationFee}</li>
          </ul>
          ${
            meetingLink
              ? `<p><strong>Meeting link:</strong> <a href="${meetingLink}">${meetingLink}</a></p>`
              : ''
          }
        `,
      });
    } catch (emailErr) {
      console.error('Booking email failed:', emailErr);
    }

    res.status(201).json({ success: true, data: appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
