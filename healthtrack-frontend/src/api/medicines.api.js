import axios from './axios';

// Get all medicines
export const getMedicines = async (params = {}) => {
  try {
    const response = await axios.get('/medicines', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Get single medicine
export const getMedicine = async (id) => {
  try {
    const response = await axios.get(`/medicines/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Get today's medicines
export const getTodaysMedicines = async () => {
  try {
    const response = await axios.get('/medicines/today');
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Add new medicine
export const addMedicine = async (medicineData) => {
  try {
    const response = await axios.post('/medicines', medicineData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Update medicine
export const updateMedicine = async (id, medicineData) => {
  try {
    const response = await axios.put(`/medicines/${id}`, medicineData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Delete medicine
export const deleteMedicine = async (id) => {
  try {
    const response = await axios.delete(`/medicines/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Mark medicine as taken
export const markMedicineTaken = async (id) => {
  try {
    const response = await axios.post(`/medicines/${id}/taken`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Get active medicines
export const getActiveMedicines = async () => {
  try {
    const response = await axios.get('/medicines', {
      params: { isActive: true },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};