import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Banknote, CalendarDays, ClipboardList, Package, Pill, TrendingUp, Users, AlertTriangle, CalendarClock,
} from 'lucide-react'
import { useShop, orderAmount } from '../context/ShopContext'
import { DashboardHero3D } from '../components/3d/MedicalScene'
import StatCard from '../components/dashboard/StatCard'
import DashboardCharts from '../components/dashboard/DashboardCharts'
import DashboardWidgets from '../components/dashboard/DashboardWidgets'
import { inr, toISODate } from '../utils/format'
import { daysToExpiry, sellableQuantity } from '../utils/inventory'

export default function Dashboard() {
  const { state } = useShop()
  const { orders, sales, products, batches, customers, categories, settings } = state

  const stats = useMemo(() => {
    const orderRevenue = orders.filter((order) => order.status === 'delivered').reduce((sum, order) => sum + orderAmount(order), 0)
    const saleRevenue = sales.reduce((sum, sale) => sum + (Number(sale.total) || 0), 0)
    const totalRevenue = orderRevenue + saleRevenue
    const todayKey = toISODate()
    const monthStart = new Date()
    monthStart.setDate(1)
    const todayRevenue =
      sales.filter((sale) => toISODate(sale.saleDate) === todayKey).reduce((sum, sale) => sum + sale.total, 0) +
      orders.filter((order) => order.status === 'delivered' && toISODate(order.orderDate) === todayKey).reduce((sum, order) => sum + orderAmount(order), 0)
    const monthlyRevenue =
      sales.filter((sale) => new Date(sale.saleDate) >= monthStart).reduce((sum, sale) => sum + sale.total, 0) +
      orders.filter((order) => order.status === 'delivered' && new Date(order.orderDate) >= monthStart).reduce((sum, order) => sum + orderAmount(order), 0)
    const lowStockProducts = new Set(
      batches
        .filter((batch) => {
          const qty = sellableQuantity(batch)
          return qty > 0 && qty <= (batch.minStock || settings.operations.lowStockThreshold)
        })
        .map((batch) => batch.productId),
    ).size
    const expiringMedicines = batches.filter((batch) => {
      const days = daysToExpiry(batch)
      return days !== null && days >= 0 && days <= settings.operations.expiryAlertThresholdDays && sellableQuantity(batch) > 0
    }).length
    return {
      totalRevenue,
      todayRevenue,
      monthlyRevenue,
      totalOrders: orders.length,
      pendingOrders: orders.filter((order) => ['pending', 'prescription_required'].includes(order.status)).length,
      completedOrders: orders.filter((order) => order.status === 'delivered').length,
      totalMedicines: products.filter((product) => product.status === 'active').length,
      totalCustomers: customers.length,
      lowStockProducts,
      expiringMedicines,
    }
  }, [orders, sales, products, batches, customers, settings])

  return (
    <div className="space-y-8">
      {/* Welcome banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-900 p-6 shadow-xl shadow-emerald-900/15 md:p-10">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <div className="relative grid items-center gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white md:text-4xl">
              Welcome back, Ajay
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-7 text-emerald-100 md:text-base">
              Monitor revenue, prescription approvals, batch expiry, low stock and daily operations for {settings.shop.name}.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/billing"
                className="rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-emerald-800 shadow-md transition hover:bg-emerald-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/40"
              >
                Open Billing
              </Link>
              <Link
                to="/products/add"
                className="rounded-xl border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/40"
              >
                Add Medicine
              </Link>
              <Link
                to="/reports"
                className="rounded-xl border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/40"
              >
                View Reports
              </Link>
            </div>
          </div>
          <div className="relative h-56 md:h-72">
            <DashboardHero3D />
          </div>
        </div>
      </section>

      {/* Revenue */}
      <section>
        <h2 className="mb-3 text-sm font-bold text-slate-500">Revenue</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard title="Total Revenue" value={inr(stats.totalRevenue)} subtitle="POS + delivered orders" icon={Banknote} tone="sky" />
          <StatCard title="Today's Revenue" value={inr(stats.todayRevenue)} subtitle="Today's total" icon={TrendingUp} tone="emerald" />
          <StatCard title="Monthly Revenue" value={inr(stats.monthlyRevenue)} subtitle="Current month" icon={CalendarDays} tone="violet" />
        </div>
      </section>

      {/* Operations */}
      <section>
        <h2 className="mb-3 text-sm font-bold text-slate-500">Operations</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard title="Total Orders" value={stats.totalOrders} subtitle={`${stats.pendingOrders} pending`} icon={ClipboardList} tone="amber" />
          <StatCard title="Completed Orders" value={stats.completedOrders} subtitle="Delivered" icon={Package} tone="emerald" />
          <StatCard title="Total Medicines" value={stats.totalMedicines} subtitle="Active products" icon={Pill} tone="sky" />
          <StatCard title="Total Customers" value={stats.totalCustomers} subtitle="Registered accounts" icon={Users} tone="violet" />
          {settings.platform?.lowStockAlerts !== false && (
            <StatCard title="Low Stock" value={stats.lowStockProducts} subtitle="Products needing reorder" icon={AlertTriangle} tone="amber" />
          )}
          {settings.platform?.expiryAlerts !== false && (
            <StatCard title="Expiring" value={stats.expiringMedicines} subtitle="Within alert window" icon={CalendarClock} tone="red" />
          )}
        </div>
      </section>

      <DashboardCharts sales={sales} orders={orders} products={products} batches={batches} categories={categories} />
      <DashboardWidgets
        orders={orders}
        products={products}
        batches={batches}
        customers={customers}
        sales={sales}
        lowStockThreshold={settings.operations.lowStockThreshold}
        expiryThresholdDays={settings.operations.expiryAlertThresholdDays}
        lowStockAlerts={settings.platform?.lowStockAlerts !== false}
        expiryAlerts={settings.platform?.expiryAlerts !== false}
      />
    </div>
  )
}