import axios from './axios';

export const getAppointments = async (params = {}) => {
  try {
    const response = await axios.get('/appointments', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getAppointment = async (id) => {
  try {
    const response = await axios.get(`/appointments/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getUpcomingAppointments = async () => {
  try {
    const response = await axios.get('/appointments/upcoming');
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const createAppointment = async (appointmentData) => {
  try {
    const response = await axios.post('/appointments', appointmentData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updateAppointment = async (id, appointmentData) => {
  try {
    const response = await axios.put(`/appointments/${id}`, appointmentData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const cancelAppointment = async (id) => {
  try {
    const response = await axios.put(`/appointments/${id}/cancel`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteAppointment = async (id) => {
  try {
    const response = await axios.delete(`/appointments/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getAppointmentsByStatus = async (status) => {
  try {
    const response = await axios.get('/appointments', {
      params: { status },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getScheduledAppointments = async () => {
  try {
    const response = await axios.get('/appointments', {
      params: { status: 'scheduled' },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getTeleconsultInfo = async (id) => {
  const response = await axios.get(`/appointments/${id}/teleconsult`);
  return response.data;
};