import client from './client';

// Matches routes/orderRoutes.js exactly.
export const ordersApi = {
  list: (params = {}) => client.get('/orders', { params }).then((r) => r.data),
  get: (id) => client.get(`/orders/${id}`).then((r) => r.data),
  getByNumber: (orderNumber) => client.get(`/orders/order-number/${orderNumber}`).then((r) => r.data),
  getUserOrders: (userId, params = {}) => client.get(`/orders/user/${userId}`, { params }).then((r) => r.data),
  create: (payload) => client.post('/orders', payload).then((r) => r.data),
  updateStatus: (id, status) => client.patch(`/orders/${id}/status`, { status }).then((r) => r.data),
  updatePaymentStatus: (id, paymentStatus) => client.patch(`/orders/${id}/payment-status`, { paymentStatus }).then((r) => r.data),
  updateTracking: (id, trackingNumber) => client.patch(`/orders/${id}/tracking`, { trackingNumber }).then((r) => r.data),
  remove: (id) => client.delete(`/orders/${id}`).then((r) => r.data)
};
