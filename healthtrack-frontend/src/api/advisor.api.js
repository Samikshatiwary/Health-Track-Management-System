import axios from './axios';

export const getHealthReport = async (days = 90) => {
  const response = await axios.get('/advisor/report', { params: { days } });
  return response.data;
};
