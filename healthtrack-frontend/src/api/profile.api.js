import axios from './axios';

export const listProfiles = async () => {
  const response = await axios.get('/profiles');
  return response.data;
};

export const getProfile = async (id) => {
  const response = await axios.get(`/profiles/${id}`);
  return response.data;
};

export const createProfile = async (data) => {
  const response = await axios.post('/profiles', data);
  return response.data;
};

export const updateProfile = async (id, data) => {
  const response = await axios.put(`/profiles/${id}`, data);
  return response.data;
};

export const deleteProfile = async (id) => {
  const response = await axios.delete(`/profiles/${id}`);
  return response.data;
};

export const inviteCaregiver = async (id, payload) => {
  const response = await axios.post(`/profiles/${id}/invites`, payload);
  return response.data;
};

export const listProfileInvites = async (id) => {
  const response = await axios.get(`/profiles/${id}/invites`);
  return response.data;
};

export const listMyPendingInvites = async () => {
  const response = await axios.get('/profiles/invites/pending');
  return response.data;
};

export const acceptInvite = async (token) => {
  const response = await axios.post(`/profiles/invites/${token}/accept`);
  return response.data;
};

export const revokeInvite = async (inviteId) => {
  const response = await axios.delete(`/profiles/invites/${inviteId}`);
  return response.data;
};

export const removeCaregiver = async (profileId, userId) => {
  const response = await axios.delete(
    `/profiles/${profileId}/caregivers/${userId}`
  );
  return response.data;
};
