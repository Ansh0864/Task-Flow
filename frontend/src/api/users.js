import api from './client';

export const usersAPI = {
  getAll: (params = {}) => api.get('/users', { params }),
  getById: (id) => api.get(`/users/${id}`),
  deactivate: (id) => api.patch(`/users/${id}/deactivate`),
};
