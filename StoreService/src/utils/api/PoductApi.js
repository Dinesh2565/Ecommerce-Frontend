import { productAxios } from './axiosInstance';

/**
 * Product Service API
 * Matches your ProductController endpoints
 */

// ─── Products ─────────────────────────────────────────────────────────────────

export const getAllProducts = (storeId) =>
  productAxios.get('/api/products', { params: { storeId } });

export const getProductById = (productId) =>
  productAxios.get(`/api/products/${productId}`);

export const createProduct = (data) =>
  productAxios.post('/api/products', data);

export const updateProduct = (productId, data) =>
  productAxios.put(`/api/products/${productId}`, data);

export const deleteProduct = (productId) =>
  productAxios.delete(`/api/products/${productId}`);

export const getProductsByCategory = (category) =>
  productAxios.get('/api/products/category', { params: { category } });

export const searchProducts = (query) =>
  productAxios.get('/api/products/search', { params: { q: query } });

export const updateProductStock = (productId, stock) =>
  productAxios.patch(`/api/products/${productId}/stock`, { stock });

export const toggleProductStatus = (productId) =>
  productAxios.patch(`/api/products/${productId}/toggle-status`);

// ─── Categories ───────────────────────────────────────────────────────────────

export const getAllCategories = () =>
  productAxios.get('/api/products/categories');