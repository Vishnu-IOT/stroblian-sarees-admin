import client from './client';

// Matches routes/productRoutes.js exactly.
export const productsApi = {
  list: (params = {}) => client.get('/products', { params }).then((r) => r.data),
  get: (id) => client.get(`/products/${id}`).then((r) => r.data),
  getNew: (params = {}) => client.get('/products/new', { params }).then((r) => r.data),
  create: (payload) => client.post('/products', payload).then((r) => r.data),
  update: (id, payload) => client.put(`/products/${id}`, payload).then((r) => r.data),
  updateStatus: (id, status) => client.patch(`/products/${id}/status`, { status }).then((r) => r.data),
  updateNewStatus: (id, isNew) => client.patch(`/products/${id}/new-status`, { isNew }).then((r) => r.data),
  remove: (id) => client.delete(`/products/${id}`).then((r) => r.data)
};
