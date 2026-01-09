const Appointment = require('../models/Appointment');
const sendEmail = require('../services/emailService');


exports.createAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.create({
      user: req.user._id,
      ...req.body,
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
    const { status, upcoming } = req.query;

    let query = { user: req.user._id };

    if (status) {
      query.status = status;
    }

    if (upcoming === 'true') {
      query.appointmentDate = { $gte: new Date() };
      query.status = 'scheduled';
    }

    const appointments = await Appointment.find(query).sort({
      appointmentDate: 1,
    });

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


exports.getAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      user: req.user._id,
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
      user: req.user._id,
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
      user: req.user._id,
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
      user: req.user._id,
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


exports.getUpcomingAppointments = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const appointments = await Appointment.find({
      user: req.user._id,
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