import axios from 'axios';

const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' }
});

apiClient.interceptors.request.use((config) => {
  const token = config.skipAuth ? null : localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

async function request(endpoint, { method = 'GET', body, auth = true } = {}) {
  try {
    const response = await apiClient.request({
      url: endpoint,
      method,
      data: body,
      skipAuth: !auth
    });
    return response.data;
  } catch (error) {
    const data = error.response?.data || {};
    const errorMsg = Array.isArray(data.errors) && data.errors.length > 0
      ? data.errors.join('. ')
      : data.message || error.message || 'Unable to reach the server';
    throw new Error(errorMsg);
  }
}

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const authAPI = {
  login: (credentials) => request('/auth/login', { method: 'POST', body: credentials, auth: false }),
  signup: (userData) => request('/auth/register', { method: 'POST', body: userData, auth: false }),
  getMe: () => request('/auth/me')
};

export const inventoryAPI = {
  getAll: () => request('/inventory', { auth: false }),
  create: (payload) => request('/inventory', { method: 'POST', body: payload }),
  update: (id, payload) => request(`/inventory/${id}`, { method: 'PUT', body: payload }),
  remove: (id) => request(`/inventory/${id}`, { method: 'DELETE' })
};

export const donorAPI = {
  getMyProfile: () => request('/donors/me'),
  updateMyProfile: (payload) => request('/donors/me', { method: 'PUT', body: payload }),
  getAll: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.bloodGroup) params.set('bloodGroup', filters.bloodGroup);
    if (filters.city) params.set('city', filters.city);
    const query = params.toString();
    return request(`/donors${query ? `?${query}` : ''}`);
  },
  create: (payload) => request('/donors', { method: 'POST', body: payload }),
  updateById: (id, payload) => request(`/donors/${id}`, { method: 'PUT', body: payload }),
  remove: (id) => request(`/donors/${id}`, { method: 'DELETE' })
};

export const requestAPI = {
  getAll: () => request('/requests'),
  create: (payload) => request('/requests', { method: 'POST', body: payload }),
  update: (id, payload) => request(`/requests/${id}`, { method: 'PUT', body: payload }),
  remove: (id) => request(`/requests/${id}`, { method: 'DELETE' })
};
