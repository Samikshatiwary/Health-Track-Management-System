import axios from './axios';

export const getActivePlan = async () => {
  const response = await axios.get('/routine/plan');
  return response.data;
};

export const generatePlan = async (inputs) => {
  const response = await axios.post('/routine/plan', inputs);
  return response.data;
};

export const archivePlan = async (id) => {
  const response = await axios.put(`/routine/plan/${id}/archive`);
  return response.data;
};

export const getTodayCheckin = async () => {
  const response = await axios.get('/routine/today');
  return response.data;
};

export const updateCheckinItem = async (checkinId, payload) => {
  const response = await axios.put(`/routine/checkin/${checkinId}/item`, payload);
  return response.data;
};

export const getCheckinHistory = async (days = 30) => {
  const response = await axios.get('/routine/history', { params: { days } });
  return response.data;
};
