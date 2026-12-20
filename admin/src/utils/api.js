import axios from 'axios';

const rawApiUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1').replace(/\/+$/, '');

export const API_URL = rawApiUrl.endsWith('/api/v1')
  ? rawApiUrl
  : rawApiUrl.endsWith('/api')
    ? `${rawApiUrl}/v1`
    : `${rawApiUrl}/api/v1`;

export const BACKEND_ORIGIN = API_URL.replace(/\/api\/v1$/, '');
export const TOKEN_STORAGE_KEY = 'itsz_admin_token';

const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 20000,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let unauthorizedHandler = null;
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const isAuthAttempt =
      url.includes('/admin/login') ||
      url.includes('/admin/signup') ||
      url.includes('/admin/forgot-password') ||
      url.includes('/admin/reset-password') ||
      url.includes('/admin/update-password');

    if (status === 401 && !isAuthAttempt && typeof unauthorizedHandler === 'function') {
      unauthorizedHandler();
    }
    return Promise.reject(error);
  }
);

export function resolveMediaUrl(url, fallback = '') {
  if (!url || typeof url !== 'string') return fallback;
  const trimmed = url.trim();
  if (!trimmed) return fallback;
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }
  const normalized = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  if (normalized === '/images/company-logo.png' || normalized.startsWith('/favicon')) {
    return normalized;
  }
  if (
    normalized.startsWith('/uploads/') ||
    normalized.startsWith('/api/') ||
    normalized.startsWith('/images/')
  ) {
    return `${BACKEND_ORIGIN}${normalized}`;
  }
  return `${BACKEND_ORIGIN}${normalized}`;
}

export default apiClient;
