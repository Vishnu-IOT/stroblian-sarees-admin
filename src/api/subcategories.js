import client from './client';

// Matches routes/subcategoryRoutes.js exactly.
export const subcategoriesApi = {
  list: (params = {}) => client.get('/subcategories', { params }).then((r) => r.data),
  get: (id) => client.get(`/subcategories/${id}`).then((r) => r.data),
  byCategory: (categoryId) => client.get(`/subcategories/category/${categoryId}`).then((r) => r.data),
  create: (payload) => client.post('/subcategories', payload).then((r) => r.data),
  update: (id, payload) => client.put(`/subcategories/${id}`, payload).then((r) => r.data),
  remove: (id) => client.delete(`/subcategories/${id}`).then((r) => r.data)
};
