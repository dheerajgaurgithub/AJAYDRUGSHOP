import { useShop } from './ShopContext'

export const useProducts = () => {
  const shop = useShop()
  return {
    products: shop.state.products,
    categories: shop.state.categories,
    batches: shop.state.batches,
    addProduct: shop.addProduct,
    updateProduct: shop.updateProduct,
    deleteProduct: shop.deleteProduct,
    toggleProductStatus: shop.toggleProductStatus,
  }
}
