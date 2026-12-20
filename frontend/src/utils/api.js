import axios from 'axios';

const rawApiUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1').replace(/\/+$/, '');

export const API_URL = rawApiUrl.endsWith('/api/v1')
  ? rawApiUrl
  : rawApiUrl.endsWith('/api')
    ? `${rawApiUrl}/v1`
    : `${rawApiUrl}/api/v1`;

export const BACKEND_ORIGIN = API_URL.replace(/\/api\/v1$/, '');

export const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function resolveMediaUrl(url, fallback = '/images/products/laptop.jpg') {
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
  if (normalized.startsWith('/uploads/') || normalized.startsWith('/api/')) {
    return `${BACKEND_ORIGIN}${normalized}`;
  }
  if (trimmed.startsWith('/')) {
    return trimmed;
  }
  return `${BACKEND_ORIGIN}/${trimmed}`;
}

export default apiClient;
