import { createContext, useContext, useEffect, useState } from 'react'
import { api, endpoints } from '../services/api'
import { useAuth } from './AuthContext'

const defaultSettings = {
  shop: { name: 'AJAY DRUG SHOP', shopName: 'AJAY DRUG SHOP', tagline: '', address: '', phone: '', email: '', gstNumber: '', mapsUrl: '' },
  business: {},
  operations: {
    invoicePrefix: 'INV-',
    invoiceFooter: 'Thank you for shopping with us.',
    lowStockThreshold: 20,
    expiryAlertThresholdDays: 90,
    minimumOrderAmount: 0,
    freeDeliveryAbove: 149,
    deliveryCharges: 40,
  },
  platform: {
    theme: 'light',
    emailNotifications: true,
    smsNotifications: true,
    lowStockAlerts: true,
    expiryAlerts: true,
    prescriptionAlerts: true,
  },
}

const defaultWebsite = {
  announcement: '',
  hero: { title: '', subtitle: '', badge: '', primaryCta: '', secondaryCta: '', theme: 'medical-blue' },
  banners: [],
  featuredProductIds: [],
  popularCategoryIds: [],
  showAnnouncement: true,
  showHero: true,
}

const mergeSettings = (settings) => ({
  shop: { ...defaultSettings.shop, ...(settings?.shop || {}) },
  business: { ...defaultSettings.business, ...(settings?.business || {}) },
  operations: { ...defaultSettings.operations, ...(settings?.operations || {}) },
  platform: { ...defaultSettings.platform, ...(settings?.platform || {}) },
})

const mergeWebsite = (website) => ({
  ...defaultWebsite,
  ...(website || {}),
  hero: { ...defaultWebsite.hero, ...(website?.hero || {}) },
  banners: Array.isArray(website?.banners) ? website.banners : [],
  featuredProductIds: Array.isArray(website?.featuredProductIds) ? website.featuredProductIds : [],
  popularCategoryIds: Array.isArray(website?.popularCategoryIds) ? website.popularCategoryIds : [],
})

const emptyState = {
  categories: [],
  products: [],
  batches: [],
  stockMovements: [],
  customers: [],
  orders: [],
  sales: [],
  prescriptions: [],
  returns: [],
  staff: [],
  suppliers: [],
  purchases: [],
  website: defaultWebsite,
  settings: defaultSettings,
  notifications: [],
  invoiceCounter: 0,
}

export const ORDER_TRANSITIONS = {
  pending: ['prescription_required', 'confirmed', 'cancelled'],
  prescription_required: ['verified', 'rejected', 'cancelled'],
  confirmed: ['processing', 'cancelled'],
  processing: ['ready_for_dispatch', 'cancelled'],
  ready_for_dispatch: ['out_for_delivery', 'cancelled'],
  out_for_delivery: ['delivered', 'cancelled'],
  delivered: [],
  verified: ['confirmed'],
  rejected: ['prescription_required'],
  cancelled: [],
}

export const canTransitionOrder = (current, target) => ORDER_TRANSITIONS[current]?.includes(target) || false
export const orderAmount = (order) => Number(order?.total) || 0

const ShopContext = createContext(null)

export function ShopProvider({ children }) {
  const { isAuthenticated, loading: authLoading } = useAuth()
  const [state, setState] = useState(emptyState)
  const [loading, setLoading] = useState(true)

  const refresh = async () => {
    try {
      const [
        categories,
        products,
        batches,
        movements,
        customers,
        orders,
        sales,
        prescriptions,
        returns,
        staff,
        suppliers,
        purchases,
        website,
        settings,
        notifications,
      ] = await Promise.all([
        endpoints.categories.list().catch(() => []),
        endpoints.products.list({ limit: 1000 }).catch(() => []),
        endpoints.batches.list().catch(() => []),
        endpoints.inventory.movements({ limit: 500 }).catch(() => []),
        endpoints.customers.list({ limit: 500 }).catch(() => []),
        endpoints.orders.list({ limit: 500 }).catch(() => []),
        endpoints.sales.list({ limit: 500 }).catch(() => []),
        endpoints.prescriptions.list({ limit: 500 }).catch(() => []),
        endpoints.returns.list({ limit: 500 }).catch(() => []),
        endpoints.staff.list().catch(() => []),
        api.get('/inventory/suppliers').catch(() => []),
        api.get('/inventory/purchases').catch(() => []),
        endpoints.website.get().catch(() => null),
        endpoints.settings.get().catch(() => null),
        endpoints.notifications.list({ limit: 200 }).catch(() => []),
      ])

      setState({
        categories: categories || [],
        products: products || [],
        batches: batches || [],
        stockMovements: movements || [],
        customers: customers || [],
        orders: orders || [],
        sales: sales || [],
        prescriptions: prescriptions || [],
        returns: returns || [],
        staff: staff || [],
        suppliers: suppliers || [],
        purchases: purchases || [],
        website: mergeWebsite(website),
        settings: mergeSettings(settings),
        notifications: notifications || [],
        invoiceCounter: 0,
      })
    } catch (error) {
      setState(emptyState)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (authLoading || !isAuthenticated || !localStorage.getItem('ajay_admin_token')) {
      setState(emptyState)
      setLoading(false)
      return
    }
    refresh()
  }, [isAuthenticated, authLoading])

  const platformTheme = state.settings?.platform?.theme
  useEffect(() => {
    if (platformTheme !== 'dark' && platformTheme !== 'light') return
    document.documentElement.classList.toggle('dark', platformTheme === 'dark')
    try { localStorage.setItem('ajay_admin_theme', platformTheme) } catch { /* ignore */ }
  }, [platformTheme])

  const mutate = async (request) => {
    try {
      const data = await request()
      await refresh()
      return { ok: true, data }
    } catch (error) {
      return { ok: false, error: error?.message || 'Request failed', data: null }
    }
  }

  const categoryActions = {
    addCategory: async (data) => (await mutate(() => endpoints.categories.create(data))).data,
    updateCategory: async (id, data) => mutate(() => endpoints.categories.update(id, data)),
    deleteCategory: async (id) => mutate(() => endpoints.categories.remove(id)),
    toggleCategoryStatus: async (id) => {
      const category = state.categories.find((item) => item.id === id)
      if (!category) return { ok: false, error: 'Category not found' }
      return mutate(() => endpoints.categories.update(id, { status: category.status === 'active' ? 'inactive' : 'active' }))
    },
  }

  const productActions = {
    addProduct: async (data) => (await mutate(() => endpoints.products.create(data))).data,
    updateProduct: async (id, data) => mutate(() => endpoints.products.update(id, data)),
    deleteProduct: async (id) => mutate(() => endpoints.products.remove(id)),
    toggleProductStatus: async (id) => {
      const product = state.products.find((item) => item.id === id)
      if (!product) return { ok: false, error: 'Product not found' }
      const status = product.status === 'active' ? 'inactive' : 'active'
      return mutate(() => endpoints.products.update(id, { status, visible: status === 'active' ? product.visible !== false : false }))
    },
  }

  const batchActions = {
    addBatch: async (data) => mutate(() => endpoints.batches.create(data)),
    updateBatch: async (id, data) => mutate(() => endpoints.batches.update(id, data)),
    adjustBatch: async (id, delta, reason) => mutate(() => api.post(`/inventory/${id}/adjust`, { delta, reason })),
  }

  const orderActions = {
    updateOrderStatus: async (id, status, notes = '') => mutate(() => endpoints.orders.updateStatus(id, { status, notes })),
    addOrder: async (order) => mutate(() => endpoints.orders.create(order)),
  }

  const prescriptionActions = {
    updatePrescriptionStatus: async (id, status, notes = '') => mutate(() => endpoints.prescriptions.review(id, { status, reviewerNotes: notes })),
  }

  const customerActions = {
    addCustomer: async (data) => mutate(() => endpoints.customers.create(data)),
    updateCustomer: async (id, data) => mutate(() => endpoints.customers.update(id, data)),
    updateCustomerStatus: async (id, status) => mutate(() => endpoints.customers.update(id, { status })),
  }

  const supplierActions = {
    addSupplier: async (data) => mutate(() => api.post('/inventory/suppliers', data)),
    updateSupplier: async (id, data) => mutate(() => api.patch(`/inventory/suppliers/${id}`, data)),
    deleteSupplier: async (id) => mutate(() => api.delete(`/inventory/suppliers/${id}`)),
    toggleSupplierStatus: async (id) => {
      const supplier = state.suppliers.find((item) => item.id === id)
      if (!supplier) return { ok: false, error: 'Supplier not found' }
      return mutate(() => api.patch(`/inventory/suppliers/${id}`, { status: supplier.status === 'active' ? 'inactive' : 'active' }))
    },
  }

  const purchaseActions = {
    addPurchase: async (data) => mutate(() => api.post('/inventory/purchases', data)),
  }

  const saleActions = {
    createSale: async ({ items, customerId, customerName, paymentMethod, discountAmount }) => {
      const result = await mutate(() => endpoints.sales.create({ items, customerId, customerName, paymentMethod, discountAmount }))
      if (!result.ok) return { ok: false, error: result.error }
      return { ok: true, sale: result.data }
    },
  }

  const returnActions = {
    updateReturnStatus: async (id, status, notes = '') => mutate(() => endpoints.returns.update(id, { status, resolutionNotes: notes })),
    restockReturn: async (id) => mutate(() => endpoints.returns.restock(id)),
  }

  const contentActions = {
    updateWebsite: async (section, value) => mutate(() => endpoints.website.update(typeof section === 'object' && section !== null ? section : { [section]: value })),
    updateSettings: async (section, value) => mutate(() => endpoints.settings.update(typeof section === 'object' && section !== null ? section : { [section]: value })),
    saveStaff: async (record) => {
      const payload = {
        name: record.name,
        mobile: record.mobile,
        email: record.email,
        jobRole: record.role ?? record.jobRole,
        designation: record.designation,
        status: record.status,
        permissions: record.permissions,
        ...(record.password ? { password: record.password } : {}),
      }
      if (record.id) return mutate(() => endpoints.staff.update(record.id, payload))
      return mutate(() => endpoints.staff.create(payload))
    },
    deleteStaff: async (id) => mutate(() => endpoints.staff.remove(id)),
    markNotificationRead: async (id) => mutate(() => api.patch(`/notifications/${id}`, { read: true })),
    markAllNotificationsRead: async () => mutate(() => api.post('/notifications/read-all')),
    clearNotification: async (id) => mutate(() => api.delete(`/notifications/${id}`)),
    clearAllNotifications: async () => mutate(() => api.delete('/notifications/all')),
    resetData: () => refresh(),
  }

  const value = {
    state,
    loading,
    refresh,
    orderAmount,
    canTransitionOrder,
    ORDER_TRANSITIONS,
    ...categoryActions,
    ...productActions,
    ...batchActions,
    ...orderActions,
    ...prescriptionActions,
    ...customerActions,
    ...supplierActions,
    ...purchaseActions,
    ...saleActions,
    ...returnActions,
    ...contentActions,
  }

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}

export const useShop = () => useContext(ShopContext)
