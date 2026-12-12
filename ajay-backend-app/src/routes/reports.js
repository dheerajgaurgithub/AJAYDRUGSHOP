import { Router } from 'express'
import { Sale } from '../models/Sale.js'
import { Order } from '../models/Order.js'
import { Product } from '../models/Product.js'
import { Batch } from '../models/Batch.js'
import { asyncHandler, sellableQuantity, serializeBatch } from '../utils/helpers.js'
import { staffOnly } from '../middleware/auth.js'

const router = Router()

const range = (req) => {
  const from = req.query.from ? new Date(req.query.from) : new Date(Date.now() - 30 * 86400000)
  const to = req.query.to ? new Date(req.query.to) : new Date()
  return { from, to }
}

router.get('/sales', staffOnly, asyncHandler(async (req, res) => {
  const { from, to } = range(req)
  const sales = await Sale.find({ saleDate: { $gte: from, $lte: to }, status: 'completed' }).lean()
  const orders = await Order.find({ createdAt: { $gte: from, $lte: to } }).lean()
  const revenue = sales.reduce((s, sale) => s + (Number(sale.total) || 0), 0)
  const itemsSold = sales.reduce((s, sale) => s + (sale.items || []).reduce((a, i) => a + (Number(i.quantity) || 0), 0), 0)
  const byMethod = sales.reduce((acc, sale) => {
    const key = sale.paymentMethod || 'other'
    acc[key] = (acc[key] || 0) + (Number(sale.total) || 0)
    return acc
  }, {})
  const byStatus = orders.reduce((acc, order) => {
    acc[order.status] = (acc[order.status] || 0) + 1
    return acc
  }, {})
  res.json({ from, to, salesCount: sales.length, ordersCount: orders.length, revenue, itemsSold, byMethod, byStatus })
}))

router.get('/inventory', staffOnly, asyncHandler(async (req, res) => {
  const products = await Product.find({}).lean()
  const batches = await Batch.find({ status: 'active' }).lean()
  const stockValue = batches.reduce((sum, b) => sum + sellableQuantity(b) * (Number(b.purchasePrice) || 0), 0)
  const mrpValue = batches.reduce((sum, b) => sum + sellableQuantity(b) * (Number(b.mrp) || 0), 0)
  const lowStock = batches.filter((b) => sellableQuantity(b) <= (Number(req.query.threshold) || 20))
  const until = new Date(Date.now() + (Number(req.query.days) || 90) * 86400000)
  const expiring = batches.filter((b) => b.expiryDate && new Date(b.expiryDate) <= until)
  const outOfStockProducts = products.filter((p) => !batches.some((b) => String(b.productId) === String(p._id) && sellableQuantity(b) > 0))
  res.json({
    productsCount: products.length,
    batchesCount: batches.length,
    stockValue,
    mrpValue,
    lowStockCount: lowStock.length,
    expiringCount: expiring.length,
    outOfStockCount: outOfStockProducts.length,
    lowStock: lowStock.map(serializeBatch),
    expiring: expiring.map(serializeBatch),
  })
}))

router.get('/profit', staffOnly, asyncHandler(async (req, res) => {
  const { from, to } = range(req)
  const sales = await Sale.find({ saleDate: { $gte: from, $lte: to }, status: 'completed' }).lean()
  const batchIds = [...new Set(sales.flatMap((s) => (s.items || []).flatMap((i) => (i.allocations || []).map((a) => a.batchId)).filter(Boolean)))]
  const batches = await Batch.find({ _id: { $in: batchIds } }).lean()
  const batchMap = new Map(batches.map((b) => [String(b._id), b]))
  let revenue = 0
  let cost = 0
  for (const sale of sales) {
    revenue += Number(sale.total) || 0
    for (const item of sale.items || []) {
      for (const allocation of item.allocations || []) {
        const batch = batchMap.get(String(allocation.batchId))
        cost += (Number(allocation.quantity) || 0) * (Number(batch?.purchasePrice) || 0)
      }
    }
  }
  res.json({ from, to, revenue, cost, profit: revenue - cost })
}))

export default router
