import axios from './axios';

export const getHealthMetrics = async (params = {}) => {
  try {
    const response = await axios.get('/health-metrics', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getHealthMetric = async (id) => {
  try {
    const response = await axios.get(`/health-metrics/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const addHealthMetric = async (metricData) => {
  try {
    const response = await axios.post('/health-metrics', metricData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updateHealthMetric = async (id, metricData) => {
  try {
    const response = await axios.put(`/health-metrics/${id}`, metricData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteHealthMetric = async (id) => {
  try {
    const response = await axios.delete(`/health-metrics/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const calculateBMI = async (data) => {
  try {
    const response = await axios.post('/health-metrics/calculate-bmi', data);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getHealthStatistics = async (days = 30) => {
  try {
    const response = await axios.get('/health-metrics/statistics', {
      params: { days },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};