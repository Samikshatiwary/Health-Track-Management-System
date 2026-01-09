// Auth APIs
export {
  registerUser,
  loginUser,
  getCurrentUser,
  updateProfile,
  logoutUser,
} from './auth.api';

// Health Metrics APIs
export {
  getHealthMetrics,
  getHealthMetric,
  addHealthMetric,
  updateHealthMetric,
  deleteHealthMetric,
  calculateBMI,
  getHealthStatistics,
} from './healthMetrics.api';

// Medicines APIs
export {
  getMedicines,
  getMedicine,
  getTodaysMedicines,
  addMedicine,
  updateMedicine,
  deleteMedicine,
  markMedicineTaken,
  getActiveMedicines,
} from './medicines.api';

// Appointments APIs
export {
  getAppointments,
  getAppointment,
  getUpcomingAppointments,
  createAppointment,
  updateAppointment,
  cancelAppointment,
  deleteAppointment,
  getAppointmentsByStatus,
  getScheduledAppointments,
} from './appointments.api';

// Health Records APIs
export {
  getHealthRecords,
  getHealthRecord,
  getHealthRecordsByType,
  createHealthRecord,
  updateHealthRecord,
  deleteHealthRecord,
  deleteHealthRecordFile,
  searchHealthRecords,
  filterHealthRecordsByDate,
} from './healthRecords.api';