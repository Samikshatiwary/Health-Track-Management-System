const cron = require('node-cron');
const Medicine = require('../models/Medicine');
const Appointment = require('../models/Appointment');
const sendEmail = require('./emailService');

// Resolve the recipients for a profile-scoped reminder:
// the profile owner + every caregiver share. View-only shares are skipped.
const recipientsForProfile = (profile) => {
  if (!profile) return [];
  const recipients = [];
  if (profile.account) {
    recipients.push({
      email: profile.account.email,
      name: profile.account.name,
      relation: 'self',
    });
  }
  for (const share of profile.sharedWith || []) {
    if (share.role !== 'caregiver' || !share.user) continue;
    recipients.push({
      email: share.user.email,
      name: share.user.name,
      relation: 'caregiver',
    });
  }
  return recipients;
};

const populateProfileRecipients = (path) => ({
  path,
  populate: [
    { path: 'account', select: 'name email' },
    { path: 'sharedWith.user', select: 'name email' },
  ],
});

// send medicine reminders
const sendMedicineReminders = async () => {
  try {
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;

    const medicines = await Medicine.find({
      isActive: true,
      reminderEnabled: true,
      timings: currentTime,
    }).populate(populateProfileRecipients('profile'));

    for (const medicine of medicines) {
      const patientName = medicine.profile?.name || 'the patient';
      const recipients = recipientsForProfile(medicine.profile);

      for (const recipient of recipients) {
        try {
          const greeting =
            recipient.relation === 'caregiver'
              ? `Hi ${recipient.name}, this is a reminder for ${patientName}'s medicine.`
              : `Hi ${recipient.name}, this is a reminder to take your medicine.`;

          await sendEmail({
            email: recipient.email,
            subject: `Medicine Reminder - ${patientName}`,
            html: `
              <h2>Medicine Reminder</h2>
              <p>${greeting}</p>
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
              <p>- HealthTrack Team</p>
            `,
          });
          console.log(
            `Medicine reminder sent to ${recipient.email} for ${patientName}`
          );
        } catch (error) {
          console.error(
            `Failed to send medicine reminder to ${recipient.email}:`,
            error
          );
        }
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

    const appointments = await Appointment.find({
      appointmentDate: { $gte: tomorrow, $lt: dayAfterTomorrow },
      status: 'scheduled',
      reminderSent: false,
    }).populate(populateProfileRecipients('profile'));

    for (const appointment of appointments) {
      const patientName = appointment.profile?.name || 'the patient';
      const recipients = recipientsForProfile(appointment.profile);
      let anySent = false;

      for (const recipient of recipients) {
        try {
          const greeting =
            recipient.relation === 'caregiver'
              ? `Hi ${recipient.name}, this is a reminder about ${patientName}'s upcoming appointment.`
              : `Hi ${recipient.name}, this is a reminder about your upcoming appointment.`;

          await sendEmail({
            email: recipient.email,
            subject: `Appointment Reminder - ${patientName}`,
            html: `
              <h2>Appointment Reminder</h2>
              <p>${greeting}</p>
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
              <p>- HealthTrack Team</p>
            `,
          });
          anySent = true;
          console.log(
            `Appointment reminder sent to ${recipient.email} for ${patientName}`
          );
        } catch (error) {
          console.error(
            `Failed to send appointment reminder to ${recipient.email}:`,
            error
          );
        }
      }

      if (anySent) {
        appointment.reminderSent = true;
        await appointment.save();
      }
    }
  } catch (error) {
    console.error('Error in sendAppointmentReminders:', error);
  }
};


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