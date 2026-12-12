export const formatINR = (n) =>
  `₹${Number(n || 0).toLocaleString('en-IN')}`

export const discountPercent = (mrp, price) =>
  mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0

export const ORDER_STATUSES = [
  'Pending',
  'Prescription Verification Required',
  'Confirmed',
  'Processing',
  'Ready for Dispatch',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
]

export const TRACKING_STEPS = [
  'Pending',
  'Prescription Verification Required',
  'Confirmed',
  'Processing',
  'Ready for Dispatch',
  'Out for Delivery',
  'Delivered',
]

export const statusIndex = (status) => TRACKING_STEPS.indexOf(status)

export const truncate = (str, n = 80) =>
  str && str.length > n ? `${str.slice(0, n)}…` : str

const STORAGE_KEYS = {
  cart: 'ads_cart',
}

export const storage = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS[key] || key)
      return raw ? JSON.parse(raw) : fallback
    } catch {
      return fallback
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(STORAGE_KEYS[key] || key, JSON.stringify(value))
    } catch {
      /* storage full / unavailable */
    }
  },
  remove(key) {
    localStorage.removeItem(STORAGE_KEYS[key] || key)
  },
}

export const passwordStrength = (pwd = '') => {
  let score = 0
  if (pwd.length >= 8) score++
  if (/[A-Z]/.test(pwd)) score++
  if (/[0-9]/.test(pwd)) score++
  if (/[^A-Za-z0-9]/.test(pwd)) score++
  return score
}

export const strengthLabel = (score) =>
  ['', 'Weak', 'Fair', 'Good', 'Strong'][score] || ''

export const isValidEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

export const isValidMobile = (mobile) => /^[6-9]\d{9}$/.test(mobile)

export const isValidPin = (pin) => /^\d{6}$/.test(pin)
