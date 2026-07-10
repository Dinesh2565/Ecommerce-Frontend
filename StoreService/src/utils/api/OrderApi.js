import { orderAxios } from './axiosInstance';

/**
 * Order Service API
 * Matches your OrderController endpoints
 */

// ─── Orders ───────────────────────────────────────────────────────────────────

export const getOrdersByStore = (storeId, params) =>
  orderAxios.get(`/api/orders/store/${storeId}`, { params });

export const getOrderById = (orderId) =>
  orderAxios.get(`product/getproductbyId/${orderId}`);

export const getOrdersByStatus = (storeId, status) =>
  orderAxios.get(`/api/orders/store/${storeId}/status/${status}`);

export const getOrdersByCategory = (storeId, category) =>
  orderAxios.get(`/api/orders/store/${storeId}/category/${category}`);

export const acceptOrder = (orderId) =>
  orderAxios.put(`/api/orders/${orderId}/accept`);

export const rejectOrder = (orderId, reason) =>
  orderAxios.put(`/api/orders/${orderId}/reject`, { reason });

export const packOrder = (orderId) =>
  orderAxios.put(`/api/orders/${orderId}/pack`);

export const shipOrder = (orderId) =>
  orderAxios.put(`/api/orders/${orderId}/ship`);

export const deliverOrder = (orderId) =>
  orderAxios.put(`/api/orders/${orderId}/deliver`);

export const cancelOrder = (orderId, reason) =>
  orderAxios.put(`/api/orders/${orderId}/cancel`, { reason });

// ─── Order stats ─────────────────────────────────────────────────────────────

export const getOrderStats = (storeId) =>
  orderAxios.get(`/api/orders/store/${storeId}/stats`);