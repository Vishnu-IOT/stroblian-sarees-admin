import React from 'react';

// Maps the backend's exact enum values (Order.status, Order.paymentStatus,
// Product.status) to a visual tone. Falls back to neutral for anything else.
const TONE_MAP = {
  // Product.status
  active: 'success',
  inactive: 'neutral',
  discontinued: 'danger',
  // Order.status
  pending: 'warning',
  confirmed: 'info',
  processing: 'info',
  shipped: 'gold',
  delivered: 'success',
  cancelled: 'danger',
  returned: 'danger',
  // Order.paymentStatus
  completed: 'success',
  failed: 'danger',
  refunded: 'neutral'
};

export default function Badge({ value, label }) {
  const tone = TONE_MAP[value] || 'neutral';
  return <span className={`badge badge-${tone}`}>{label || value}</span>;
}
