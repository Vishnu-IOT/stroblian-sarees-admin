import client from './client';

// Matches routes/categoryRoutes.js exactly.
export const categoriesApi = {
  list: (params = {}) => client.get('/categories', { params }).then((r) => r.data),
  get: (id) => client.get(`/categories/${id}`).then((r) => r.data),
  create: (payload) => client.post('/categories', payload).then((r) => r.data),
  update: (id, payload) => client.put(`/categories/${id}`, payload).then((r) => r.data),
  remove: (id) => client.delete(`/categories/${id}`).then((r) => r.data)
};
