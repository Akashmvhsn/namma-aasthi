import axios from 'axios';

export const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
export const SOCKET_URL = API_BASE || window.location.origin;
export const TOKEN_KEY = 'na_token';

export const storage = {
  get(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  },
  set(key, value) {
    try { localStorage.setItem(key, value); } catch { /* ignore */ }
  },
  remove(key) {
    try { localStorage.removeItem(key); } catch { /* ignore */ }
  },
};

const api = axios.create({ baseURL: `${API_BASE}/api` });

api.interceptors.request.use((config) => {
  const token = storage.get(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const url = err.config?.url || '';
    if (err.response?.status === 401 && storage.get(TOKEN_KEY) && !url.startsWith('/auth/') && url !== '/admin/login') {
      window.dispatchEvent(new CustomEvent('auth:expired', { detail: err.response?.data?.message }));
    }
    return Promise.reject(err);
  }
);

/** Machine-readable reason sent with some errors, e.g. POST_LIMIT. */
export const errCode = (e) => e?.response?.data?.code;

export const errMsg = (e) => e?.response?.data?.message || e?.message || 'Something went wrong';

/** Uploaded files are stored as /uploads/xyz.jpg — prefix with the API origin when hosted separately. */
export const mediaUrl = (url) => (!url ? '' : /^https?:\/\//.test(url) ? url : `${API_BASE}${url}`);

export default api;
