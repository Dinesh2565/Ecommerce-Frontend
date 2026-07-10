import axios from 'axios';
import { toast } from 'react-toastify';

const createInstance = (baseURL) => {
  const instance = axios.create({
    baseURL,
    timeout: Number(import.meta.env.VITE_API_TIMEOUT) || 10000,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  instance.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem('store_token');

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      return config;
    },
    (error) => Promise.reject(error)
  );

  instance.interceptors.response.use(
    (response) => response,
    (error) => {
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.message ||
        'An unexpected error occurred';

      if (error?.response?.status === 401) {
        toast.error('Session expired. Please login again.');
        localStorage.removeItem('store_token');
      } else if (error?.response?.status === 403) {
        toast.error('You do not have permission to perform this action.');
      } else if (error?.response?.status >= 500) {
        toast.error(`Server error: ${message}`);
      }

      return Promise.reject(error);
    }
  );

  return instance;
};

export const storeAxios = createInstance(
  import.meta.env.VITE_STORE_SERVICE_URL || 'http://localhost:8081'
);

export const productAxios = createInstance(
  import.meta.env.VITE_PRODUCT_SERVICE_URL || 'http://localhost:8081'
);

export const orderAxios = createInstance(
  import.meta.env.VITE_ORDER_SERVICE_URL || 'http://localhost:8081'
);