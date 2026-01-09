const cron = require('node-cron');
const Medicine = require('../models/Medicine');
const Appointment = require('../models/Appointment');
const sendEmail = require('./emailService');
const User = require('../models/User');

// send medicine reminders
const sendMedicineReminders = async () => {
  try {
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;

    // find medicines that need reminders
    const medicines = await Medicine.find({
      isActive: true,
      reminderEnabled: true,
      timings: currentTime,
    }).populate('user', 'name email');

    for (const medicine of medicines) {
      try {
        await sendEmail({
          email: medicine.user.email,
          subject: 'Medicine Reminder - HealthTrack',
          html: `
            <h2>Medicine Reminder</h2>
            <p>Hi ${medicine.user.name},</p>
            <p>This is a reminder to take your medicine:</p>
            <ul>
              <li><strong>Medicine:</strong> ${medicine.name}</li>
              <li><strong>Dosage:</strong> ${medicine.dosage}</li>
              <li><strong>Time:</strong> ${currentTime}</li>
              ${
                medicine.instructions
                  ? `<li><strong>Instructions:</strong> ${medicine.instructions}</li>`
                  : ''
              }
            </ul>
            <p>Stay healthy!</p>
            <p>- HealthTrack Team</p>
          `,
        });
        console.log(`Medicine reminder sent to ${medicine.user.email}`);
      } catch (error) {
        console.error(
          `Failed to send medicine reminder to ${medicine.user.email}:`,
          error
        );
      }
    }
  } catch (error) {
    console.error('Error in sendMedicineReminders:', error);
  }
};

// send appointment reminders (24 hours before)
const sendAppointmentReminders = async () => {
  try {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    const dayAfterTomorrow = new Date(tomorrow);
    dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1);

    // find appointments scheduled for tomorrow that haven't been reminded
    const appointments = await Appointment.find({
      appointmentDate: {
        $gte: tomorrow,
        $lt: dayAfterTomorrow,
      },
      status: 'scheduled',
      reminderSent: false,
    }).populate('user', 'name email');

    for (const appointment of appointments) {
      try {
        await sendEmail({
          email: appointment.user.email,
          subject: 'Appointment Reminder - HealthTrack',
          html: `
            <h2>Appointment Reminder</h2>
            <p>Hi ${appointment.user.name},</p>
            <p>This is a reminder about your upcoming appointment:</p>
            <ul>
              <li><strong>Doctor:</strong> ${appointment.doctorName}</li>
              <li><strong>Specialty:</strong> ${appointment.specialty}</li>
              <li><strong>Date:</strong> ${new Date(
                appointment.appointmentDate
              ).toLocaleDateString()}</li>
              <li><strong>Time:</strong> ${appointment.appointmentTime}</li>
              <li><strong>Type:</strong> ${appointment.type}</li>
            </ul>
            ${
              appointment.meetingLink
                ? `<p><strong>Meeting Link:</strong> <a href="${appointment.meetingLink}">${appointment.meetingLink}</a></p>`
                : ''
            }
            <p>Please be on time!</p>
            <p>- HealthTrack Team</p>
          `,
        });

        // mark reminder as sent
        appointment.reminderSent = true;
        await appointment.save();

        console.log(`Appointment reminder sent to ${appointment.user.email}`);
      } catch (error) {
        console.error(
          `Failed to send appointment reminder to ${appointment.user.email}:`,
          error
        );
      }
    }
  } catch (error) {
    console.error('Error in sendAppointmentReminders:', error);
  }
};

// initialize reminder schedulers
const initializeReminders = () => {
  // Check for medicine reminders every minute
  cron.schedule('* * * * *', () => {
    sendMedicineReminders();
  });

  // Check for appointment reminders every hour
  cron.schedule('0 * * * *', () => {
    sendAppointmentReminders();
  });

  console.log('Reminder services initialized');
};

module.exports = {
  initializeReminders,
  sendMedicineReminders,
  sendAppointmentReminders,
};