import { create } from 'zustand';
import {
  getHealthMetrics,
  addHealthMetric,
  updateHealthMetric,
  deleteHealthMetric,
  calculateBMI,
  getHealthStatistics,
} from '@/api/healthMetrices.api';
import {
  getMedicines,
  getTodaysMedicines,
  addMedicine,
  updateMedicine,
  deleteMedicine,
  markMedicineTaken,
} from '@/api/medicines.api';
import {
  getAppointments,
  getUpcomingAppointments,
  createAppointment,
  updateAppointment,
  cancelAppointment,
  deleteAppointment,
} from '@/api/appointments.api';
import {
  getHealthRecords,
  createHealthRecord,
  updateHealthRecord,
  deleteHealthRecord,
  deleteHealthRecordFile,
} from '@/api/healthRecords.api';
import toast from 'react-hot-toast';

const useHealthStore = create((set, get) => ({
  healthMetrics: [],
  metricsPagination: null,
  currentMetric: null,
  healthStats: null,
  bmiData: null,

  medicines: [],
  medicinesPagination: null,
  todaysMedicines: [],
  currentMedicine: null,

  appointments: [],
  appointmentsPagination: null,
  upcomingAppointments: [],
  currentAppointment: null,

  healthRecords: [],
  recordsPagination: null,
  currentRecord: null,

  isLoading: false,
  error: null,

  
  // Fetch all health metrics
  fetchHealthMetrics: async (params) => {
    set({ isLoading: true, error: null });
    try {
      const response = await getHealthMetrics(params);
      set({
        healthMetrics: response.data,
        metricsPagination: response.pagination || null,
        isLoading: false,
      });
      return response;
    } catch (error) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Failed to fetch health metrics'
      });
      throw error;
    }
  },

  // Add health metric
  addHealthMetric: async (metricData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await addHealthMetric(metricData);
      set((state) => ({
        healthMetrics: [response.data, ...state.healthMetrics],
        isLoading: false,
      }));
      toast.success('Health metric added successfully');
      return response;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  // Update health metric
  updateHealthMetric: async (id, metricData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await updateHealthMetric(id, metricData);
      set((state) => ({
        healthMetrics: state.healthMetrics.map((metric) =>
          metric._id === id ? response.data : metric
        ),
        isLoading: false,
      }));
      toast.success('Health metric updated successfully');
      return response;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  // Delete health metric
  deleteHealthMetric: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await deleteHealthMetric(id);
      set((state) => ({
        healthMetrics: state.healthMetrics.filter((metric) => metric._id !== id),
        isLoading: false,
      }));
      toast.success('Health metric deleted successfully');
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  // Calculate BMI
  calculateBMI: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await calculateBMI(data);
      set({ bmiData: response.data, isLoading: false });
      return response;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  // Get health statistics
  fetchHealthStats: async (days = 30) => {
    set({ isLoading: true, error: null });
    try {
      const response = await getHealthStatistics(days);
      set({ healthStats: response.data, isLoading: false });
      return response;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  // Fetch all medicines
  fetchMedicines: async (params) => {
    set({ isLoading: true, error: null });
    try {
      const response = await getMedicines(params);
      set({
        medicines: response.data,
        medicinesPagination: response.pagination || null,
        isLoading: false,
      });
      return response;
    } catch (error) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Failed to fetch medicines'
      });
      throw error;
    }
  },

  // Fetch today's medicines
  fetchTodaysMedicines: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await getTodaysMedicines();
      set({ todaysMedicines: response.data, isLoading: false });
      return response;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  // Add medicine
  addMedicine: async (medicineData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await addMedicine(medicineData);
      set((state) => ({
        medicines: [response.data, ...state.medicines],
        isLoading: false,
      }));
      toast.success('Medicine added successfully');
      return response;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  // Update medicine
  updateMedicine: async (id, medicineData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await updateMedicine(id, medicineData);
      set((state) => ({
        medicines: state.medicines.map((medicine) =>
          medicine._id === id ? response.data : medicine
        ),
        isLoading: false,
      }));
      toast.success('Medicine updated successfully');
      return response;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  // Delete medicine
  deleteMedicine: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await deleteMedicine(id);
      set((state) => ({
        medicines: state.medicines.filter((medicine) => medicine._id !== id),
        isLoading: false,
      }));
      toast.success('Medicine deleted successfully');
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  // Mark medicine as taken
  markMedicineTaken: async (id, payload = {}) => {
    try {
      const response = await markMedicineTaken(id, payload);
      const log = response.data?.log;
      set((state) => ({
        todaysMedicines: state.todaysMedicines.map((medicine) => {
          if (medicine._id !== id) return medicine;
          const todayLogs = [...(medicine.todayLogs || []), log].filter(Boolean);
          const takenSlots = todayLogs
            .map((entry) => entry.scheduledTime)
            .filter(Boolean);
          return { ...medicine, todayLogs, takenSlots };
        }),
      }));
      toast.success('Medicine marked as taken');
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Fetch all appointments
  fetchAppointments: async (params) => {
    set({ isLoading: true, error: null });
    try {
      const response = await getAppointments(params);
      set({
        appointments: response.data,
        appointmentsPagination: response.pagination || null,
        isLoading: false,
      });
      return response;
    } catch (error) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Failed to fetch appointments'
      });
      throw error;
    }
  },

  // Fetch upcoming appointments
  fetchUpcomingAppointments: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await getUpcomingAppointments();
      set({ upcomingAppointments: response.data, isLoading: false });
      return response;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  // Create appointment
  createAppointment: async (appointmentData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await createAppointment(appointmentData);
      set((state) => ({
        appointments: [response.data, ...state.appointments],
        isLoading: false,
      }));
      toast.success('Appointment created successfully');
      return response;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  // Update appointment
  updateAppointment: async (id, appointmentData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await updateAppointment(id, appointmentData);
      set((state) => ({
        appointments: state.appointments.map((appointment) =>
          appointment._id === id ? response.data : appointment
        ),
        isLoading: false,
      }));
      toast.success('Appointment updated successfully');
      return response;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  // Cancel appointment
  cancelAppointment: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await cancelAppointment(id);
      set((state) => ({
        appointments: state.appointments.map((appointment) =>
          appointment._id === id ? response.data : appointment
        ),
        isLoading: false,
      }));
      toast.success('Appointment cancelled successfully');
      return response;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  // Delete appointment
  deleteAppointment: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await deleteAppointment(id);
      set((state) => ({
        appointments: state.appointments.filter((appointment) => appointment._id !== id),
        isLoading: false,
      }));
      toast.success('Appointment deleted successfully');
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  // Fetch all health records
  fetchHealthRecords: async (params) => {
    set({ isLoading: true, error: null });
    try {
      const response = await getHealthRecords(params);
      set({
        healthRecords: response.data,
        recordsPagination: response.pagination || null,
        isLoading: false,
      });
      return response;
    } catch (error) {
      set({
        isLoading: false,
        error: error.response?.data?.message || 'Failed to fetch health records'
      });
      throw error;
    }
  },

  // Create health record
  createHealthRecord: async (recordData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await createHealthRecord(recordData);
      set((state) => ({
        healthRecords: [response.data, ...state.healthRecords],
        isLoading: false,
      }));
      toast.success('Health record created successfully');
      return response;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  // Update health record
  updateHealthRecord: async (id, recordData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await updateHealthRecord(id, recordData);
      set((state) => ({
        healthRecords: state.healthRecords.map((record) =>
          record._id === id ? response.data : record
        ),
        isLoading: false,
      }));
      toast.success('Health record updated successfully');
      return response;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  // Delete health record
  deleteHealthRecord: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await deleteHealthRecord(id);
      set((state) => ({
        healthRecords: state.healthRecords.filter((record) => record._id !== id),
        isLoading: false,
      }));
      toast.success('Health record deleted successfully');
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  // Delete file from health record
  deleteHealthRecordFile: async (recordId, fileIndex) => {
    set({ isLoading: true, error: null });
    try {
      const response = await deleteHealthRecordFile(recordId, fileIndex);
      set((state) => ({
        healthRecords: state.healthRecords.map((record) =>
          record._id === recordId ? response.data : record
        ),
        isLoading: false,
      }));
      toast.success('File deleted successfully');
      return response;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  clearError: () => set({ error: null }),

  // Set current item for editing
  setCurrentMetric: (metric) => set({ currentMetric: metric }),
  setCurrentMedicine: (medicine) => set({ currentMedicine: medicine }),
  setCurrentAppointment: (appointment) => set({ currentAppointment: appointment }),
  setCurrentRecord: (record) => set({ currentRecord: record }),

  // clear all data for logout
  clearAllData: () => set({
    healthMetrics: [],
    metricsPagination: null,
    medicines: [],
    medicinesPagination: null,
    appointments: [],
    appointmentsPagination: null,
    healthRecords: [],
    recordsPagination: null,
    todaysMedicines: [],
    upcomingAppointments: [],
    healthStats: null,
    bmiData: null,
    currentMetric: null,
    currentMedicine: null,
    currentAppointment: null,
    currentRecord: null,
    error: null,
  }),
}));

export default useHealthStore;