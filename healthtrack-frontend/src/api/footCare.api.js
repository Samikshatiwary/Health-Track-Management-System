import axios from './axios';

export const getFootCareSummary = async () => {
  const response = await axios.get('/foot-care/summary');
  return response.data;
};

export const logFootCheck = async (data) => {
  const response = await axios.post('/foot-care', data);
  return response.data;
};

export const listFootChecks = async (params = {}) => {
  const response = await axios.get('/foot-care', { params });
  return response.data;
};

export const deleteFootCheck = async (id) => {
  const response = await axios.delete(`/foot-care/${id}`);
  return response.data;
};
