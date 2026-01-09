export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  HEALTH_METRICS: '/health-metrics',
  MEDICINES: '/medicines',
  APPOINTMENTS: '/appointments',
  HEALTH_RECORDS: '/health-records',
  PROFILE: '/profile',
};

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

export const GENDER_OPTIONS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
];

export const MEDICINE_FREQUENCY = [
  { value: 'once-daily', label: 'Once Daily' },
  { value: 'twice-daily', label: 'Twice Daily' },
  { value: 'thrice-daily', label: 'Thrice Daily' },
  { value: 'four-times-daily', label: 'Four Times Daily' },
  { value: 'as-needed', label: 'As Needed' },
  { value: 'custom', label: 'Custom' },
];

export const APPOINTMENT_TYPES = [
  { value: 'virtual', label: 'Virtual' },
  { value: 'in-person', label: 'In-Person' },
];

export const APPOINTMENT_STATUS = [
  { value: 'scheduled', label: 'Scheduled', color: 'info' },
  { value: 'completed', label: 'Completed', color: 'success' },
  { value: 'cancelled', label: 'Cancelled', color: 'danger' },
  { value: 'no-show', label: 'No Show', color: 'warning' },
];

export const RECORD_TYPES = [
  { value: 'prescription', label: 'Prescription' },
  { value: 'lab-report', label: 'Lab Report' },
  { value: 'medical-report', label: 'Medical Report' },
  { value: 'x-ray', label: 'X-Ray' },
  { value: 'scan', label: 'Scan' },
  { value: 'other', label: 'Other' },
];

export const BMI_CATEGORIES = {
  UNDERWEIGHT: { min: 0, max: 18.5, color: 'warning', label: 'Underweight' },
  NORMAL: { min: 18.5, max: 25, color: 'success', label: 'Normal' },
  OVERWEIGHT: { min: 25, max: 30, color: 'warning', label: 'Overweight' },
  OBESE: { min: 30, max: 100, color: 'danger', label: 'Obese' },
};