import { STATUS_TRANSITIONS } from './constants';

export const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount ?? 0);

export const formatDate = (dateString) => {
  if (!dateString) return '–';
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(dateString));
};

export const formatDateShort = (dateString) => {
  if (!dateString) return '–';
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  }).format(new Date(dateString));
};

export const getStatusTransitions = (currentStatus) =>
  STATUS_TRANSITIONS[currentStatus] ?? [];

export const calculateOrderTotal = (items = []) =>
  items.reduce((sum, item) => sum + (item.price ?? 0) * (item.quantity ?? 1), 0);

export const truncate = (text = '', max = 60) =>
  text.length <= max ? text : `${text.slice(0, max)}…`;

export const getInitials = (name = '') =>
  name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();

export const buildQueryString = (params = {}) =>
  Object.entries(params)
    .filter(([, v]) => v !== '' && v !== null && v !== undefined)
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join('&');