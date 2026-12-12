import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ajay_admin_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const status = err?.response?.status
    const url = err?.config?.url || ''
    if (status === 401 && !url.includes('/auth/')) {
      localStorage.removeItem('ajay_admin_token')
      localStorage.removeItem('ajay_admin_user')
      if (!window.location.pathname.startsWith('/login')) window.location.href = '/login'
    }
    return Promise.reject(err?.response?.data || err)
  },
)

const resource = (path) => ({
  list: (params) => api.get(path, { params }),
  get: (id) => api.get(`${path}/${id}`),
  create: (data) => api.post(path, data),
  update: (id, data) => api.patch(`${path}/${id}`, data),
  remove: (id) => api.delete(`${path}/${id}`),
})

export const endpoints = {
  auth: {
    login: (data) => api.post('/auth/admin/login', data),
    logout: () => api.post('/auth/admin/logout'),
    me: () => api.get('/auth/admin/me'),
  },
  products: resource('/products'),
  categories: resource('/categories'),
  orders: {
    ...resource('/orders'),
    updateStatus: (id, data) => api.patch(`/orders/${id}/status`, data),
    cancel: (id, data) => api.post(`/orders/${id}/cancel`, data),
    track: (id) => api.get(`/orders/${id}/track`),
  },
  inventory: {
    ...resource('/inventory'),
    movements: (params) => api.get('/inventory/movements', { params }),
    lowStock: (params) => api.get('/inventory/low-stock', { params }),
    expiring: (params) => api.get('/inventory/expiring', { params }),
  },
  batches: resource('/batches'),
  sales: resource('/sales'),
  customers: resource('/customers'),
  prescriptions: {
    ...resource('/prescriptions'),
    review: (id, data) => api.patch(`/prescriptions/${id}`, data),
  },
  returns: {
    ...resource('/returns'),
    restock: (id) => api.post(`/returns/${id}/restock`),
  },
  reports: {
    sales: (params) => api.get('/reports/sales', { params }),
    inventory: (params) => api.get('/reports/inventory', { params }),
    profit: (params) => api.get('/reports/profit', { params }),
  },
  website: {
    get: () => api.get('/website'),
    update: (data) => api.put('/website', data),
  },
  staff: resource('/staff'),
  settings: {
    get: () => api.get('/settings'),
    update: (data) => api.put('/settings', data),
  },
  notifications: {
    ...resource('/notifications'),
    markAllRead: () => api.patch('/notifications/read-all'),
    clearAll: () => api.delete('/notifications/all'),
  },
}
