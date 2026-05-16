import axios from './axios';

export const getDiabetesSummary = async (days = 7) => {
  const response = await axios.get('/diabetes/summary', { params: { days } });
  return response.data;
};

export const getDiabetesSettings = async () => {
  const response = await axios.get('/diabetes/settings');
  return response.data;
};

export const updateDiabetesSettings = async (data) => {
  const response = await axios.put('/diabetes/settings', data);
  return response.data;
};

export const addGlucoseReading = async (data) => {
  const response = await axios.post('/diabetes/glucose', data);
  return response.data;
};

export const getGlucoseReadings = async (params = {}) => {
  const response = await axios.get('/diabetes/glucose', { params });
  return response.data;
};

export const updateGlucoseReading = async (id, data) => {
  const response = await axios.put(`/diabetes/glucose/${id}`, data);
  return response.data;
};

export const deleteGlucoseReading = async (id) => {
  const response = await axios.delete(`/diabetes/glucose/${id}`);
  return response.data;
};

export const addInsulinDose = async (data) => {
  const response = await axios.post('/diabetes/insulin', data);
  return response.data;
};

export const getInsulinDoses = async (params = {}) => {
  const response = await axios.get('/diabetes/insulin', { params });
  return response.data;
};

export const updateInsulinDose = async (id, data) => {
  const response = await axios.put(`/diabetes/insulin/${id}`, data);
  return response.data;
};

export const deleteInsulinDose = async (id) => {
  const response = await axios.delete(`/diabetes/insulin/${id}`);
  return response.data;
};
