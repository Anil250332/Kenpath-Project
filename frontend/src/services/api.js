import { getLocalToday } from '../utils/dateUtils';

const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
const TOKEN_STORAGE_KEY = 'sweety_auth_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    'X-Client-Date': getLocalToday(),
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(payload.message || 'Something went wrong.');
    error.status = response.status;
    throw error;
  }

  return payload.data;
}

export const authApi = {
  register(body) {
    return request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },
  login(body) {
    return request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },
  getProfile() {
    return request('/auth/me');
  },
};

export const readingsApi = {
  list(params = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        query.set(key, String(value));
      }
    });
    const qs = query.toString();
    return request(`/readings${qs ? `?${qs}` : ''}`);
  },
  create(body) {
    return request('/readings', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },
  update(id, body) {
    return request(`/readings/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  },
  remove(id) {
    return request(`/readings/${id}`, {
      method: 'DELETE',
    });
  },
};

export const reportsApi = {
  getReports(date) {
    const qs = date ? `?date=${encodeURIComponent(date)}` : '';
    return request(`/reports${qs}`);
  },
};
