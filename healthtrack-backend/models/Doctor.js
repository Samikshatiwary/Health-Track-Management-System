const mongoose = require('mongoose');

const availabilitySchema = new mongoose.Schema(
  {
    dayOfWeek: { type: Number, min: 0, max: 6, required: true }, // 0 = Sun
    startTime: { type: String, required: true }, // "09:00"
    endTime: { type: String, required: true }, // "13:00"
  },
  { _id: false }
);

const doctorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    title: { type: String, default: 'Dr.' },
    specialty: {
      type: String,
      required: true,
      enum: [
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
      ],
    },
    qualifications: [String],
    hospital: { type: String, required: true },
    city: { type: String, required: true },
    yearsExperience: { type: Number, default: 0 },
    consultationFee: { type: Number, required: true }, // INR
    rating: { type: Number, min: 0, max: 5, default: 4.5 },
    reviewCount: { type: Number, default: 0 },
    languages: { type: [String], default: ['English'] },
    bio: String,
    photo: String,
    registrationNumber: String,
    modes: {
      type: [String],
      enum: ['in-person', 'virtual'],
      default: ['in-person', 'virtual'],
    },
    availability: { type: [availabilitySchema], default: [] },
    slotDurationMinutes: { type: Number, default: 30 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

doctorSchema.index({ specialty: 1, city: 1, isActive: 1 });
doctorSchema.index({ name: 'text', hospital: 'text', city: 'text' });

module.exports = mongoose.model('Doctor', doctorSchema);
