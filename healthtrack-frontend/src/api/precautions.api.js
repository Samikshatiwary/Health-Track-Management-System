import axios from './axios';

export const getPrecautions = async () => {
  const response = await axios.get('/precautions');
  return response.data;
};
