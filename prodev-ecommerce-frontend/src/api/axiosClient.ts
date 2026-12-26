import axios from 'axios';

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('nature_shop_access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const code = error.response?.data?.code;
    const originalRequest = error.config as typeof error.config & {
      _retry?: boolean;
    };

    if (
      status === 401 &&
      code === 'token_not_valid' &&
      originalRequest &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;
      localStorage.removeItem('nature_shop_access_token');
      localStorage.removeItem('nature_shop_refresh_token');
      if (originalRequest.headers) {
        delete originalRequest.headers.Authorization;
      }
      return axiosClient(originalRequest);
    }

    return Promise.reject(error);
  },
);

export function extractApiError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;
    if (typeof data === 'string') return data;
    if (data?.detail) return String(data.detail);
    if (data && typeof data === 'object') {
      const firstKey = Object.keys(data)[0];
      const val = data[firstKey];
      return Array.isArray(val) ? `${firstKey}: ${val[0]}` : String(val);
    }
    return error.message || 'Network error occurred.';
  }
  return 'An unexpected error occurred.';
}

export default axiosClient;