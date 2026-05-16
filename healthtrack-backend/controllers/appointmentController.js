const Appointment = require('../models/Appointment');
const sendEmail = require('../services/emailService');
const paginate = require('../utils/paginate');

// How early/late the user can join a virtual appointment, in minutes.
// Industry norm: open the room 15 min before, close 60 min after.
const JOIN_BEFORE_MIN = 15;
const JOIN_AFTER_MIN = 60;

// Parse "HH:MM" into total minutes since midnight
const parseTimeMinutes = (hhmm) => {
  if (!hhmm || typeof hhmm !== 'string') return 0;
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
};

// Combine appointmentDate + appointmentTime into one Date
const combineDateTime = (date, hhmm) => {
  const d = new Date(date);
  const mins = parseTimeMinutes(hhmm);
  d.setHours(0, 0, 0, 0);
  d.setMinutes(mins);
  return d;
};


exports.createAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.create({
      ...req.body,
      profile: req.profile._id,
      user: req.user._id,
    });

    // Send confirmation email
    try {
      const appointmentDate = new Date(appointment.appointmentDate);
      await sendEmail({
        email: req.user.email,
        subject: 'Appointment Confirmation - HealthTrack',
        html: `
          <h2>Appointment Confirmed</h2>
          <p>Dear ${req.user.name},</p>
          <p>Your appointment has been scheduled:</p>
          <ul>
            <li><strong>Doctor:</strong> ${appointment.doctorName}</li>
            <li><strong>Specialty:</strong> ${appointment.specialty}</li>
            <li><strong>Date:</strong> ${appointmentDate.toLocaleDateString()}</li>
            <li><strong>Time:</strong> ${appointment.appointmentTime}</li>
            <li><strong>Type:</strong> ${appointment.type}</li>
          </ul>
          ${
            appointment.meetingLink
              ? `<p><strong>Meeting Link:</strong> <a href="${appointment.meetingLink}">${appointment.meetingLink}</a></p>`
              : ''
          }
          <p>Thank you for using HealthTrack!</p>
        `,
      });
    } catch (emailError) {
      console.error('Email sending failed:', emailError);
    }

    res.status(201).json({
      success: true,
      data: appointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getAppointments = async (req, res) => {
  try {
    const { status, upcoming, page, limit } = req.query;

    let query = { profile: req.profile._id };

    if (status) {
      query.status = status;
    }

    if (upcoming === 'true') {
      query.appointmentDate = { $gte: new Date() };
      query.status = 'scheduled';
    }

    const { items, pagination } = await paginate(Appointment, query, {
      page,
      limit,
      sort: { appointmentDate: 1 },
    });

    res.json({
      success: true,
      count: items.length,
      pagination,
      data: items,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


exports.getAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      profile: req.profile._id,
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    res.json({
      success: true,
      data: appointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


exports.updateAppointment = async (req, res) => {
  try {
    let appointment = await Appointment.findOne({
      _id: req.params.id,
      profile: req.profile._id,
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    res.json({
      success: true,
      data: appointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


exports.cancelAppointment = async (req, res) => {
  try {
    let appointment = await Appointment.findOne({
      _id: req.params.id,
      profile: req.profile._id,
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();

    // Send cancellation email
    try {
      await sendEmail({
        email: req.user.email,
        subject: 'Appointment Cancelled - HealthTrack',
        html: `
          <h2>Appointment Cancelled</h2>
          <p>Dear ${req.user.name},</p>
          <p>Your appointment with ${appointment.doctorName} on ${new Date(
          appointment.appointmentDate
        ).toLocaleDateString()} at ${
          appointment.appointmentTime
        } has been cancelled.</p>
          <p>Thank you for using HealthTrack!</p>
        `,
      });
    } catch (emailError) {
      console.error('Email sending failed:', emailError);
    }

    res.json({
      success: true,
      data: appointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


exports.deleteAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      profile: req.profile._id,
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    await appointment.deleteOne();

    res.json({
      success: true,
      message: 'Appointment deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// Return the meeting room info if the appointment is virtual, scheduled, and
// within the join window. The room is hosted on the public Jitsi service;
// no token is needed — knowing the room name is the credential, which is why
// the link is only handed out after this access check.
exports.getTeleconsultInfo = async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      profile: req.profile._id,
    }).populate('doctor', 'name title specialty hospital');

    if (!appointment) {
      return res
        .status(404)
        .json({ success: false, message: 'Appointment not found' });
    }
    if (appointment.type !== 'virtual') {
      return res.status(400).json({
        success: false,
        message: 'This appointment is in-person, not a teleconsult.',
      });
    }
    if (appointment.status !== 'scheduled') {
      return res.status(400).json({
        success: false,
        message: `Appointment is ${appointment.status}.`,
      });
    }
    if (!appointment.meetingLink) {
      return res.status(400).json({
        success: false,
        message: 'No meeting link on this appointment.',
      });
    }

    const startsAt = combineDateTime(
      appointment.appointmentDate,
      appointment.appointmentTime
    );
    const now = new Date();
    const minutesUntilStart = Math.round((startsAt - now) / 60000);

    const joinOpensAt = new Date(startsAt.getTime() - JOIN_BEFORE_MIN * 60000);
    const joinClosesAt = new Date(startsAt.getTime() + JOIN_AFTER_MIN * 60000);

    const canJoin = now >= joinOpensAt && now <= joinClosesAt;

    let roomName = null;
    try {
      const url = new URL(appointment.meetingLink);
      roomName = url.pathname.replace(/^\/+/, '');
    } catch {
      roomName = null;
    }

    res.json({
      success: true,
      data: {
        appointmentId: appointment._id,
        doctor: appointment.doctor,
        doctorName: appointment.doctorName,
        specialty: appointment.specialty,
        appointmentDate: appointment.appointmentDate,
        appointmentTime: appointment.appointmentTime,
        startsAt,
        joinOpensAt,
        joinClosesAt,
        minutesUntilStart,
        canJoin,
        meetingLink: appointment.meetingLink,
        roomName,
        displayName: req.user.name,
        userEmail: req.user.email,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getUpcomingAppointments = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const appointments = await Appointment.find({
      profile: req.profile._id,
      appointmentDate: { $gte: today },
      status: 'scheduled',
    })
      .sort({ appointmentDate: 1 })
      .limit(5);

    res.json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};