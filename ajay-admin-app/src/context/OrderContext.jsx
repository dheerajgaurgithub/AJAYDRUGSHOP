import { useShop } from './ShopContext'

export const useOrders = () => {
  const shop = useShop()
  return {
    orders: shop.state.orders,
    prescriptions: shop.state.prescriptions,
    customers: shop.state.customers,
    products: shop.state.products,
    batches: shop.state.batches,
    updateOrderStatus: shop.updateOrderStatus,
    addOrder: shop.addOrder,
    updatePrescriptionStatus: shop.updatePrescriptionStatus,
  }
}
