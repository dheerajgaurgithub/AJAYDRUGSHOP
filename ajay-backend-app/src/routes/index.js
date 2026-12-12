import { Router } from 'express'
import authRoutes from './auth.js'
import productRoutes from './products.js'
import categoryRoutes from './categories.js'
import inventoryRoutes from './inventory.js'
import orderRoutes from './orders.js'
import saleRoutes from './sales.js'
import prescriptionRoutes from './prescriptions.js'
import customerRoutes from './customers.js'
import addressRoutes from './addresses.js'
import returnRoutes from './returns.js'
import staffRoutes from './staff.js'
import websiteRoutes from './website.js'
import settingsRoutes from './settings.js'
import notificationRoutes from './notifications.js'
import reportRoutes from './reports.js'
import paymentRoutes from './payments.js'
import uploadRoutes from './uploads.js'

const router = Router()

router.get('/', (req, res) => {
  res.json({
    service: 'ajay-backend-app',
    health: '/api/health',
    endpoints: [
      '/api/auth', '/api/products', '/api/categories', '/api/batches', '/api/inventory',
      '/api/orders', '/api/sales', '/api/prescriptions', '/api/customers', '/api/addresses',
      '/api/returns', '/api/staff', '/api/website', '/api/settings', '/api/notifications',
      '/api/reports', '/api/payments',
    ],
  })
})

router.use('/auth', authRoutes)
router.use('/products', productRoutes)
router.use('/categories', categoryRoutes)
router.use('/batches', inventoryRoutes)
router.use('/inventory', inventoryRoutes)
router.use('/orders', orderRoutes)
router.use('/sales', saleRoutes)
router.use('/prescriptions', prescriptionRoutes)
router.use('/customers', customerRoutes)
router.use('/addresses', addressRoutes)
router.use('/returns', returnRoutes)
router.use('/staff', staffRoutes)
router.use('/website', websiteRoutes)
router.use('/settings', settingsRoutes)
router.use('/notifications', notificationRoutes)
router.use('/reports', reportRoutes)
router.use('/payments', paymentRoutes)
router.use('/uploads', uploadRoutes)

export default router
