import axios, { AxiosError } from 'axios';

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'https://prodev-ecommerce-backend.onrender.com/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30s timeout to accommodate Render free-tier cold starts
});

axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const extractApiError = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const axiosErr = error as AxiosError<{ detail?: string; message?: string }>;
    if (axiosErr.code === 'ECONNABORTED') {
      return 'Server is waking up from sleep. Please click Retry in a moment.';
    }
    if (!axiosErr.response) {
      return 'Network error. Please check your internet connection.';
    }
    return (
      axiosErr.response.data?.detail ||
      axiosErr.response.data?.message ||
      `Request failed with status ${axiosErr.response.status}`
    );
  }
  return 'An unexpected error occurred.';
};

export default axiosClient;