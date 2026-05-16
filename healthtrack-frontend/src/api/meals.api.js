import axios from './axios';

export const searchFoods = async (q = '', limit = 30) => {
  const response = await axios.get('/meals/foods/search', { params: { q, limit } });
  return response.data;
};

export const getTodayMeals = async () => {
  const response = await axios.get('/meals/today');
  return response.data;
};

export const logMeal = async (data) => {
  const response = await axios.post('/meals', data);
  return response.data;
};

export const listMeals = async (params = {}) => {
  const response = await axios.get('/meals', { params });
  return response.data;
};

export const deleteMeal = async (id) => {
  const response = await axios.delete(`/meals/${id}`);
  return response.data;
};
