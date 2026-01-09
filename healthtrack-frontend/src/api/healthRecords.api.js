import axios from './axios';

export const getHealthRecords = async (params = {}) => {
  try {
    const response = await axios.get('/health-records', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getHealthRecord = async (id) => {
  try {
    const response = await axios.get(`/health-records/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getHealthRecordsByType = async (type) => {
  try {
    const response = await axios.get(`/health-records/by-type/${type}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const createHealthRecord = async (recordData) => {
  try {
    const formData = new FormData();

    // Append text fields
    formData.append('title', recordData.title);
    formData.append('type', recordData.type);
    formData.append('date', recordData.date);
    
    if (recordData.description) {
      formData.append('description', recordData.description);
    }
    if (recordData.doctorName) {
      formData.append('doctorName', recordData.doctorName);
    }
    if (recordData.facility) {
      formData.append('facility', recordData.facility);
    }
    if (recordData.tags) {
      formData.append('tags', recordData.tags);
    }

    // Append files
    if (recordData.files && recordData.files.length > 0) {
      for (let i = 0; i < recordData.files.length; i++) {
        formData.append('files', recordData.files[i]);
      }
    }

    const response = await axios.post('/health-records', formData, {
      //headers: {
        //'Content-Type': 'multipart/form-data',
      //},
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updateHealthRecord = async (id, recordData) => {
  try {
    const formData = new FormData();

    // Append text fields
    if (recordData.title) formData.append('title', recordData.title);
    if (recordData.type) formData.append('type', recordData.type);
    if (recordData.date) formData.append('date', recordData.date);
    if (recordData.description) formData.append('description', recordData.description);
    if (recordData.doctorName) formData.append('doctorName', recordData.doctorName);
    if (recordData.facility) formData.append('facility', recordData.facility);
    if (recordData.tags) formData.append('tags', recordData.tags);

    // Append new files if any
    if (recordData.files && recordData.files.length > 0) {
      for (let i = 0; i < recordData.files.length; i++) {
        formData.append('files', recordData.files[i]);
      }
    }

    const response = await axios.put(`/health-records/${id}`, formData, {
      //headers: {
        //'Content-Type': 'multipart/form-data',
      //},
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteHealthRecord = async (id) => {
  try {
    const response = await axios.delete(`/health-records/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteHealthRecordFile = async (recordId, fileIndex) => {
  try {
    const response = await axios.delete(
      `/health-records/${recordId}/files/${fileIndex}`
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const searchHealthRecords = async (searchTerm) => {
  try {
    const response = await axios.get('/health-records', {
      params: { search: searchTerm },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const filterHealthRecordsByDate = async (startDate, endDate) => {
  try {
    const response = await axios.get('/health-records', {
      params: {
        startDate,
        endDate,
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};