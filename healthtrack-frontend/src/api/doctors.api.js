import axios from './axios';

export const listSpecialties = async () => {
  const response = await axios.get('/doctors/specialties');
  return response.data;
};

export const listDoctors = async (params = {}) => {
  const response = await axios.get('/doctors', { params });
  return response.data;
};

export const getDoctor = async (id) => {
  const response = await axios.get(`/doctors/${id}`);
  return response.data;
};

export const getDoctorSlots = async (id, date) => {
  const response = await axios.get(`/doctors/${id}/slots`, {
    params: { date },
  });
  return response.data;
};

export const getDoctorWeek = async (id, days = 7) => {
  const response = await axios.get(`/doctors/${id}/week`, { params: { days } });
  return response.data;
};

export const bookDoctor = async (id, payload) => {
  const response = await axios.post(`/doctors/${id}/book`, payload);
  return response.data;
};
