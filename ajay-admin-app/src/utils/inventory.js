import { daysBetween, toISODate } from './format'

export const batchExpiryDate = (batch) => batch?.expiryDate || batch?.expiry || null

export const isExpiredBatch = (batch, today = new Date()) => {
  const expiry = batchExpiryDate(batch)
  return Boolean(expiry && new Date(expiry) < new Date(toISODate(today)))
}

export const daysToExpiry = (batch, today = new Date()) => {
  const expiry = batchExpiryDate(batch)
  if (!expiry) return null
  return daysBetween(toISODate(today), expiry)
}

export const sellableQuantity = (batch, today = new Date()) => {
  if (!batch || isExpiredBatch(batch, today)) return 0
  return Math.max(0, Number(batch.quantity) || 0)
}

export const productStock = (batches = [], productId, { includeExpired = false } = {}) =>
  batches
    .filter((batch) => batch.productId === productId)
    .reduce((sum, batch) => sum + (includeExpired || !isExpiredBatch(batch) ? Math.max(0, Number(batch.quantity) || 0) : 0), 0)

export const productStockValue = (batches = [], productId) =>
  batches
    .filter((batch) => batch.productId === productId)
    .reduce((sum, batch) => sum + Math.max(0, Number(batch.quantity) || 0) * (Number(batch.purchasePrice) || 0), 0)

export const pickFEFO = (batches = [], productId, requestedQty, today = new Date()) => {
  const qty = Number(requestedQty) || 0
  if (qty <= 0) return { ok: false, allocations: [], shortage: qty }
  const candidates = batches
    .filter((batch) => batch.productId === productId && sellableQuantity(batch, today) > 0)
    .sort((a, b) => String(batchExpiryDate(a)).localeCompare(String(batchExpiryDate(b))))
  const allocations = []
  let remaining = qty
  for (const batch of candidates) {
    if (remaining <= 0) break
    const available = sellableQuantity(batch, today)
    const take = Math.min(available, remaining)
    allocations.push({ batchId: batch.id, quantity: take, batch })
    remaining -= take
  }
  return { ok: remaining <= 0, allocations, shortage: Math.max(0, remaining) }
}

export const batchHealth = (batch, lowStockThreshold = 20, expiryThresholdDays = 90, today = new Date()) => {
  const qty = Math.max(0, Number(batch?.quantity) || 0)
  const expiryDays = daysToExpiry(batch, today)
  if (isExpiredBatch(batch, today) || expiryDays === 0) return 'expired'
  if (qty <= 0) return 'out-of-stock'
  if (expiryDays !== null && expiryDays <= expiryThresholdDays) return 'near-expiry'
  if (qty <= lowStockThreshold) return 'low-stock'
  return 'healthy'
}

export const healthTone = (health) => {
  if (health === 'healthy') return 'green'
  if (health === 'low-stock' || health === 'near-expiry') return 'amber'
  return 'red'
}
