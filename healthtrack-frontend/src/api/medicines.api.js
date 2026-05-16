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
export const markMedicineTaken = async (id, payload = {}) => {
  try {
    const response = await axios.post(`/medicines/${id}/taken`, payload);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Get intake history for a medicine
export const getMedicineHistory = async (id, params = {}) => {
  try {
    const response = await axios.get(`/medicines/${id}/history`, { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Preview interactions for a candidate drug name against the profile's active meds
export const previewInteractions = async (name, excludeMedicineId) => {
  try {
    const response = await axios.post('/medicines/interactions/preview', {
      name,
      excludeMedicineId,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Audit every pair of currently-active medicines on the profile
export const getActiveInteractions = async () => {
  try {
    const response = await axios.get('/medicines/interactions');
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