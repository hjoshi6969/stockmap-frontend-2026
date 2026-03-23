import axios from 'axios';

const BASE = window.location.hostname === 'localhost'
  ? 'http://localhost:4001/api'
  : 'https://stockmap-backend-2026-production.up.railway.app';

const api = axios.create({ baseURL: BASE });

export const products = {
  getAll:       (params) => api.get('/products', { params }),
  getById:      (id) => api.get(`/products/${id}`),
  getByBarcode: (code) => api.get(`/products/barcode/${encodeURIComponent(code)}`),
  create:       (data) => api.post('/products', data),
  update:       (id, data) => api.put(`/products/${id}`, data),
};

export const locations = {
  assign: (data) => api.post('/locations/assign', data),
  getAll: (params) => api.get('/locations', { params }),
  create: (data) => api.post('/locations', data),
};
