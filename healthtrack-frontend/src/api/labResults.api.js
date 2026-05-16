import axios from './axios';

// Upload an image, OCR + parse on the backend, return extracted candidates.
// Does NOT save to the DB — call createLabResults to commit.
export const extractFromImage = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await axios.post('/lab-results/extract', formData, {
    timeout: 60000, // OCR is slow on first run while language data downloads
  });
  return response.data;
};

export const getBiomarkers = async () => {
  const response = await axios.get('/lab-results/biomarkers');
  return response.data;
};

export const getLabResults = async (params = {}) => {
  const response = await axios.get('/lab-results', { params });
  return response.data;
};

export const getLabResult = async (id) => {
  const response = await axios.get(`/lab-results/${id}`);
  return response.data;
};

export const createLabResults = async (payload) => {
  // payload = { results: [...] } for batch, or single object
  const response = await axios.post('/lab-results', payload);
  return response.data;
};

export const updateLabResult = async (id, data) => {
  const response = await axios.put(`/lab-results/${id}`, data);
  return response.data;
};

export const deleteLabResult = async (id) => {
  const response = await axios.delete(`/lab-results/${id}`);
  return response.data;
};

export const getLabTrend = async (biomarker, params = {}) => {
  const response = await axios.get(`/lab-results/trends/${biomarker}`, {
    params,
  });
  return response.data;
};
