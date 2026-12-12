import { useShop } from './ShopContext'

export const useNotifications = () => {
  const shop = useShop()
  return {
    notifications: shop.state.notifications,
    unreadCount: shop.state.notifications.filter((notification) => !notification.read).length,
    markNotificationRead: shop.markNotificationRead,
    markAllNotificationsRead: shop.markAllNotificationsRead,
    clearNotification: shop.clearNotification,
    clearAllNotifications: shop.clearAllNotifications,
  }
}
