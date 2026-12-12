import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useCatalog } from './CatalogContext'
import { storage } from '../utils/helpers'

const CartContext = createContext(null)

function CartProvider({ children }) {
  const { getProductById, operations } = useCatalog()
  const [items, setItems] = useState(() => storage.get('cart', []))

  useEffect(() => storage.set('cart', items), [items])

  const addToCart = (productId, qty = 1) => {
    const product = getProductById(productId)
    if (!product || !product.active) return
    if (product.outOfStock || product.stock <= 0) return
    setItems((prev) => {
      const existing = prev.find((i) => i.id === productId)
      if (existing) {
        return prev.map((i) =>
          i.id === productId ? { ...i, qty: Math.min(i.qty + qty, product.stock) } : i,
        )
      }
      return [...prev, { id: productId, qty: Math.min(qty, product.stock) }]
    })
  }

  const updateQty = (productId, qty) => {
    const product = getProductById(productId)
    if (qty <= 0) return removeFromCart(productId)
    const max = product?.stock || qty
    setItems((prev) =>
      prev.map((i) => (i.id === productId ? { ...i, qty: Math.min(qty, max) } : i)),
    )
  }

  const removeFromCart = (productId) => {
    setItems((prev) => prev.filter((i) => i.id !== productId))
  }

  const clearCart = () => setItems([])

  const cartDetails = useMemo(
    () =>
      items
        .map((item) => {
          const product = getProductById(item.id)
          if (!product) return null
          return { ...product, qty: item.qty }
        })
        .filter(Boolean),
    [items, getProductById],
  )

  const totals = useMemo(() => {
    const subtotal = cartDetails.reduce((sum, i) => sum + i.price * i.qty, 0)
    const mrpTotal = cartDetails.reduce((sum, i) => sum + i.mrp * i.qty, 0)
    const savings = Math.max(0, mrpTotal - subtotal)
    const tax = cartDetails.reduce((sum, i) => sum + i.price * i.qty * ((Number(i.gstRate) || 0) / 100), 0)
    const freeAbove = Number(operations?.freeDeliveryAbove ?? operations?.freeDeliveryMinimum ?? 149)
    const deliveryFee = Number(operations?.deliveryCharges ?? 40)
    const deliveryCharge = subtotal === 0 || subtotal >= freeAbove ? 0 : deliveryFee
    return { subtotal, mrpTotal, savings, discount: savings, tax, deliveryCharge, freeDeliveryAbove: freeAbove, total: subtotal + tax + deliveryCharge }
  }, [cartDetails, operations])

  const value = {
    items,
    cartDetails,
    itemCount: items.reduce((sum, i) => sum + i.qty, 0),
    totals,
    addToCart,
    updateQty,
    removeFromCart,
    clearCart,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export { CartContext, CartProvider }
export const useCart = () => {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
