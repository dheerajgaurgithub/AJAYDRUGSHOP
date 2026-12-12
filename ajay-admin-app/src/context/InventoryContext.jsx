import { useShop } from './ShopContext'

export const useInventory = () => {
  const shop = useShop()
  return {
    batches: shop.state.batches,
    products: shop.state.products,
    stockMovements: shop.state.stockMovements,
    settings: shop.state.settings,
    addBatch: shop.addBatch,
    updateBatch: shop.updateBatch,
    adjustBatch: shop.adjustBatch,
  }
}
