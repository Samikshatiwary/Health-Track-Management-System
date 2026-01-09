import * as yup from 'yup';

// Auth Schemas
export const loginSchema = yup.object({
  email: yup
    .string()
    .email('Invalid email address')
    .required('Email is required'),
  password: yup
    .string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
});

export const registerSchema = yup.object({
  name: yup.string().required('Name is required'),
  email: yup
    .string()
    .email('Invalid email address')
    .required('Email is required'),
  password: yup
    .string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password'), null], 'Passwords must match')
    .required('Confirm password is required'),
});

// Profile Schema
export const profileSchema = yup.object({
  name: yup.string().required('Name is required'),
  phone: yup.string(),
  dateOfBirth: yup.date(),
  gender: yup.string().oneOf(['male', 'female', 'other']),
  bloodGroup: yup.string().oneOf(['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']),
  height: yup.number().positive('Height must be positive'),
});

// Health Metric Schema
export const healthMetricSchema = yup.object({
  date: yup.date().required('Date is required'),
  weight: yup.object({
    value: yup.number().positive('Weight must be positive'),
  }),
  bloodPressure: yup.object({
    systolic: yup.number().positive('Systolic must be positive'),
    diastolic: yup.number().positive('Diastolic must be positive'),
  }),
  heartRate: yup.object({
    value: yup.number().positive('Heart rate must be positive'),
  }),
  bloodSugar: yup.object({
    value: yup.number().positive('Blood sugar must be positive'),
    type: yup.string().oneOf(['fasting', 'random', 'post-meal']),
  }),
});

// Medicine Schema
export const medicineSchema = yup.object({
  name: yup.string().required('Medicine name is required'),
  dosage: yup.string().required('Dosage is required'),
  frequency: yup
    .string()
    .required('Frequency is required')
    .oneOf(['once-daily', 'twice-daily', 'thrice-daily', 'four-times-daily', 'as-needed', 'custom']),
  timings: yup.array().of(yup.string()),
  startDate: yup.date().required('Start date is required'),
  endDate: yup.date(),
  instructions: yup.string(),
  prescribedBy: yup.string(),
});

// Appointment Schema
export const appointmentSchema = yup.object({
  doctorName: yup.string().required('Doctor name is required'),
  specialty: yup.string().required('Specialty is required'),
  appointmentDate: yup.date().required('Appointment date is required'),
  appointmentTime: yup.string().required('Appointment time is required'),
  type: yup.string().oneOf(['virtual', 'in-person']).required('Type is required'),
  reason: yup.string().required('Reason is required'),
  notes: yup.string(),
  meetingLink: yup.string().url('Invalid URL'),
});

// Health Record Schema
export const healthRecordSchema = yup.object({
  title: yup.string().required('Title is required'),
  type: yup
    .string()
    .required('Type is required')
    .oneOf(['prescription', 'lab-report', 'medical-report', 'x-ray', 'scan', 'other']),
  date: yup.date().required('Date is required'),
  description: yup.string(),
  doctorName: yup.string(),
  facility: yup.string(),
});