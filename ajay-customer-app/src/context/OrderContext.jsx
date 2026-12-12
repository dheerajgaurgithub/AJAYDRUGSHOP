import { createContext, useContext, useEffect, useState } from 'react'
import { useAuth } from './AuthContext'
import { orderService, addressService, prescriptionService } from '../services'

const OrderContext = createContext(null)

const paymentMap = { cod: 'cod', upi: 'upi', online: 'online', cash: 'cash', netbanking: 'netbanking' }

export function OrderProvider({ children }) {
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  const [addresses, setAddresses] = useState([])
  const [prescriptions, setPrescriptions] = useState([])
  const [loading, setLoading] = useState(false)

  const refreshOrders = async () => {
    if (!user?.id) { setOrders([]); return }
    const data = await orderService.list().catch(() => [])
    setOrders(Array.isArray(data) ? data : [])
  }

  const refreshAddresses = async () => {
    if (!user?.id) { setAddresses([]); return }
    const data = await addressService.list().catch(() => [])
    setAddresses(Array.isArray(data) ? data : [])
  }

  const refreshPrescriptions = async () => {
    if (!user?.id) { setPrescriptions([]); return }
    const data = await prescriptionService.list().catch(() => [])
    setPrescriptions(Array.isArray(data) ? data : [])
  }

  useEffect(() => {
    refreshOrders()
    refreshAddresses()
    refreshPrescriptions()
  }, [user?.id])

  const placeOrder = async ({ customer, address, items = [], paymentMethod = 'cod', prescriptionFile = null }) => {
    if (!user?.id) throw new Error('Please login to place an order')
    const payload = {
      customer: {
        name: customer?.name || user?.name || '',
        mobile: customer?.mobile || user?.mobile || '',
        email: customer?.email || user?.email || '',
      },
      address,
      items: items.map((item) => ({
        productId: item.productId || item.id,
        quantity: Number(item.quantity ?? item.qty) || 0,
      })).filter((item) => item.productId && item.quantity > 0),
      paymentMethod: paymentMap[paymentMethod] || paymentMethod || 'cod',
      notes: '',
    }
    const order = await orderService.create(payload)
    if (prescriptionFile && order?.id) {
      const form = new FormData()
      form.append('orderId', order.id)
      form.append('file', prescriptionFile)
      form.append('documentName', prescriptionFile.name || '')
      try { await prescriptionService.upload(form) } catch { /* order remains prescription_required */ }
    }
    await Promise.all([refreshOrders(), refreshPrescriptions()])
    return order
  }

  const getOrder = (id) => orders.find((o) => String(o.id) === String(id)) || null

  const cancelOrder = async (id) => {
    await orderService.cancel(id).catch(() => null)
    await refreshOrders()
  }

  const addAddress = async (address) => {
    await addressService.create(address).catch(() => null)
    await refreshAddresses()
  }

  const updateAddress = async (id, data) => {
    await addressService.update(id, data).catch(() => null)
    await refreshAddresses()
  }

  const deleteAddress = async (id) => {
    await addressService.remove(id).catch(() => null)
    await refreshAddresses()
  }

  const value = {
    orders,
    addresses,
    prescriptions,
    loading,
    placeOrder,
    getOrder,
    cancelOrder,
    addAddress,
    updateAddress,
    deleteAddress,
  }

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>
}

export const useOrders = () => {
  const ctx = useContext(OrderContext)
  if (!ctx) throw new Error('useOrders must be used within OrderProvider')
  return ctx
}
