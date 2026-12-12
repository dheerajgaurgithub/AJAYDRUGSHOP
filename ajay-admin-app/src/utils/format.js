export const inr = (value = 0) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)

export const number = (value = 0) =>
  new Intl.NumberFormat('en-IN').format(Number(value) || 0)

export const formatDate = (value) => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export const formatDateTime = (value) => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export const toISODate = (date = new Date()) => {
  const d = new Date(date)
  const offset = d.getTimezoneOffset()
  return new Date(d.getTime() - offset * 60000).toISOString().slice(0, 10)
}

export const addDays = (days, from = new Date()) => {
  const date = new Date(from)
  date.setDate(date.getDate() + days)
  return date
}

export const daysFromNowISO = (days) => toISODate(addDays(days))
export const daysAgoISO = (days) => daysFromNowISO(-days)

export const daysBetween = (start, end = new Date()) => {
  const s = new Date(start)
  const e = new Date(end)
  return Math.ceil((e - s) / 86400000)
}

export const uid = (prefix = 'id') =>
  `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`

export const titleCase = (value = '') =>
  String(value)
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase())

export const statusTone = (status = '') => {
  const value = String(status).toLowerCase()
  if (['delivered', 'completed', 'verified', 'approved', 'active', 'paid', 'healthy', 'confirmed'].includes(value)) return 'green'
  if (['pending', 'processing', 'ready for dispatch', 'under review', 'requested', 'low stock', 'near expiry'].includes(value)) return 'amber'
  if (['cancelled', 'rejected', 'expired', 'out of stock', 'failed', 'inactive'].includes(value)) return 'red'
  if (['out for delivery', 'prescription verification required'].includes(value)) return 'blue'
  return 'slate'
}

export const initials = (name = '') =>
  String(name)
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'JD'
