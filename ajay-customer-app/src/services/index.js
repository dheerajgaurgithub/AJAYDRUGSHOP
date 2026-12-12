// API-backed service modules for the MERN backend.

import api from './api'

export const authService = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  getProfile: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/me', data),
  changePassword: (data) => api.post('/auth/change-password', data),
}

export const productService = {
  list: (params) => api.get('/products', { params }),
  getById: (id) => api.get(`/products/${id}`),
  search: (q) => api.get('/products', { params: { q } }),
}

export const categoryService = {
  list: () => api.get('/categories'),
}

export const orderService = {
  create: (data) => api.post('/orders', data),
  list: () => api.get('/orders'),
  getById: (id) => api.get(`/orders/${id}`),
  cancel: (id) => api.post(`/orders/${id}/cancel`),
  track: (id) => api.get(`/orders/${id}/track`),
}

export const customerService = {
  getProfile: () => api.get('/customers/me'),
  updateProfile: (data) => api.put('/customers/me', data),
}

export const addressService = {
  list: () => api.get('/addresses'),
  create: (data) => api.post('/addresses', data),
  update: (id, data) => api.put(`/addresses/${id}`, data),
  remove: (id) => api.delete(`/addresses/${id}`),
}

export const prescriptionService = {
  upload: (formData) => api.post('/prescriptions', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  list: () => api.get('/prescriptions'),
}

export const paymentService = {
  initiate: (data) => api.post('/payments/initiate', data), // future payment gateway
  verify: (data) => api.post('/payments/verify', data),
}
