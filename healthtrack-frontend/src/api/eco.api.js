import axios from './axios';

export const getEcoCatalog = async () => {
  const response = await axios.get('/eco/catalog');
  return response.data;
};

export const getEcoSummary = async (days = 7) => {
  const response = await axios.get('/eco/summary', { params: { days } });
  return response.data;
};

export const logEcoActivity = async (data) => {
  const response = await axios.post('/eco', data);
  return response.data;
};

export const listEcoActivities = async (params = {}) => {
  const response = await axios.get('/eco', { params });
  return response.data;
};

export const deleteEcoActivity = async (id) => {
  const response = await axios.delete(`/eco/${id}`);
  return response.data;
};
