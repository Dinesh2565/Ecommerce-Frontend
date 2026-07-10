import { storeAxios } from './axiosInstance';



export const getMyStore = () =>
  storeAxios.get('/api/stores/my-store');

export const createStore = (data) =>
  storeAxios.post('/api/stores', data);

export const updateStore = (storeId, data) =>
  storeAxios.put(`/api/stores/${storeId}`, data);

export const getStoreById = (storeId) =>
  storeAxios.get(`/api/stores/${storeId}`);

export const getAllStores = () =>
  storeAxios.get('/api/stores');

export const deleteStore = (storeId) =>
  storeAxios.delete(`/api/stores/${storeId}`);

// ─── Store Stats ─────────────────────────────────────────────────────────────

export const getStoreDashboard = (storeId) =>
  storeAxios.get(`/api/stores/${storeId}/dashboard`);

export const getStoreRevenue = (storeId, params) =>
  storeAxios.get(`/api/stores/${storeId}/revenue`, { params });