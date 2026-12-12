import { Link } from 'react-router-dom'
import { AlertTriangle, ArrowRight, CalendarClock, Plus, Receipt, ShoppingBag, Truck, Users } from 'lucide-react'
import { Card, Badge, Avatar } from '../common/ui'
import { formatDate, inr, titleCase } from '../../utils/format'
import { batchHealth, daysToExpiry, sellableQuantity } from '../../utils/inventory'

const WidgetCard = ({ title, action, children }) => (
  <Card className="flex h-full flex-col">
    <div className="mb-4 flex items-center justify-between gap-3">
      <h3 className="font-black text-slate-900">{title}</h3>
      {action}
    </div>
    <div className="flex-1">{children}</div>
  </Card>
)

export default function DashboardWidgets({ orders, products, batches, customers, sales, lowStockThreshold, expiryThresholdDays, lowStockAlerts = true, expiryAlerts = true }) {
  const recentOrders = [...orders].sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate)).slice(0, 5)
  const lowStock = batches
    .filter((batch) => sellableQuantity(batch) > 0 && sellableQuantity(batch) <= (batch.minStock || lowStockThreshold))
    .slice(0, 5)
  const expiring = batches
    .filter((batch) => {
      const days = daysToExpiry(batch)
      return days !== null && days >= 0 && days <= expiryThresholdDays && sellableQuantity(batch) > 0
    })
    .sort((a, b) => daysToExpiry(a) - daysToExpiry(b))
    .slice(0, 5)
  const topProducts = Object.entries(
    [...sales.flatMap((sale) => sale.items), ...orders.flatMap((order) => order.items)].reduce((acc, item) => {
      acc[item.name] = (acc[item.name] || 0) + (Number(item.quantity) || 0)
      return acc
    }, {}),
  ).sort((a, b) => b[1] - a[1]).slice(0, 5)
  const recentCustomers = [...customers].sort((a, b) => new Date(b.registeredAt) - new Date(a.registeredAt)).slice(0, 4)
  const recentSales = [...sales].sort((a, b) => new Date(b.saleDate) - new Date(a.saleDate)).slice(0, 4)

  return (
    <div className="grid gap-5 xl:grid-cols-3">
      <WidgetCard title="Recent Orders" action={<Link to="/orders" className="inline-flex items-center gap-1 text-xs font-black text-sky-600">View all <ArrowRight size={14} /></Link>}>
        <div className="space-y-3">
          {recentOrders.map((order) => (
            <Link key={order.id} to={`/orders/${order.id}`} className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white/70 p-3 transition hover:border-sky-200 hover:bg-sky-50/60">
              <div>
                <p className="text-sm font-black text-slate-900">{order.id}</p>
                <p className="text-xs text-slate-500">{order.customerName} · {formatDate(order.orderDate)}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-black text-slate-900">{inr(order.totalAmount || order.items.reduce((sum, item) => sum + item.price * item.quantity, 0))}</p>
                <Badge tone={order.status === 'delivered' ? 'green' : order.status === 'cancelled' ? 'red' : 'amber'}>{titleCase(order.status)}</Badge>
              </div>
            </Link>
          ))}
        </div>
      </WidgetCard>

      <div className="space-y-5">
        <WidgetCard title="Low Stock Alerts" action={<Link to="/inventory/low-stock" className="inline-flex items-center gap-1 text-xs font-black text-amber-600">View all <ArrowRight size={14} /></Link>}>
          {!lowStockAlerts ? (
            <p className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-500">Low stock alerts are turned off in Settings → Platform.</p>
          ) : (
          <div className="space-y-3">
            {lowStock.map((batch) => {
              const product = products.find((item) => item.id === batch.productId)
              return (
                <div key={batch.id} className="flex items-center gap-3 rounded-2xl border border-amber-100 bg-amber-50/60 p-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700"><AlertTriangle size={18} /></div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-black text-slate-900">{product?.name || 'Unknown product'}</p>
                    <p className="text-xs text-slate-500">Batch {batch.batchNumber} · {sellableQuantity(batch)} left</p>
                  </div>
                  <Badge tone={batchHealth(batch, lowStockThreshold, expiryThresholdDays) === 'out-of-stock' ? 'red' : 'amber'}>{batchHealth(batch, lowStockThreshold, expiryThresholdDays).replace('-', ' ')}</Badge>
                </div>
              )
            })}
            {!lowStock.length && <p className="rounded-2xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">No low-stock batches.</p>}
          </div>
          )}
        </WidgetCard>

        <WidgetCard title="Expiring Soon" action={<Link to="/inventory/expiring" className="inline-flex items-center gap-1 text-xs font-black text-red-600">View all <ArrowRight size={14} /></Link>}>
          {!expiryAlerts ? (
            <p className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-500">Expiry alerts are turned off in Settings → Platform.</p>
          ) : (
          <div className="space-y-3">
            {expiring.map((batch) => {
              const product = products.find((item) => item.id === batch.productId)
              const days = daysToExpiry(batch)
              return (
                <div key={batch.id} className="flex items-center gap-3 rounded-2xl border border-red-100 bg-red-50/60 p-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-100 text-red-700"><CalendarClock size={18} /></div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-black text-slate-900">{product?.name || 'Unknown product'}</p>
                    <p className="text-xs text-slate-500">Expires {formatDate(batch.expiryDate)} · {days} days</p>
                  </div>
                  <Badge tone={days <= 30 ? 'red' : 'amber'}>{days}d</Badge>
                </div>
              )
            })}
            {!expiring.length && <p className="rounded-2xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">No medicines expiring soon.</p>}
          </div>
          )}
        </WidgetCard>
      </div>

      <div className="space-y-5">
        <WidgetCard title="Top Selling Products" action={<Link to="/reports" className="inline-flex items-center gap-1 text-xs font-black text-violet-600">Reports <ArrowRight size={14} /></Link>}>
          <div className="space-y-3">
            {topProducts.map(([name, qty], index) => (
              <div key={name} className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-400 text-xs font-black text-white">{index + 1}</div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-slate-800">{name}</p>
                  <div className="mt-1 h-1.5 rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-400" style={{ width: `${Math.min(100, (qty / (topProducts[0]?.[1] || 1)) * 100)}%` }} /></div>
                </div>
                <span className="text-sm font-black text-slate-900">{qty}</span>
              </div>
            ))}
          </div>
        </WidgetCard>

        <WidgetCard title="Recent Customers" action={<Link to="/customers" className="inline-flex items-center gap-1 text-xs font-black text-emerald-600">View all <ArrowRight size={14} /></Link>}>
          <div className="space-y-3">
            {recentCustomers.map((customer) => (
              <div key={customer.id} className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white/70 p-3">
                <Avatar name={customer.name} className="h-10 w-10 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-black text-slate-900">{customer.name}</p>
                  <p className="text-xs text-slate-500">{customer.mobile}</p>
                </div>
                <Badge tone={customer.status === 'active' ? 'green' : 'red'}>{customer.status}</Badge>
              </div>
            ))}
          </div>
        </WidgetCard>

        <WidgetCard title="Quick Actions">
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Add Medicine', to: '/products/add', icon: Plus },
              { label: 'Billing', to: '/billing', icon: Receipt },
              { label: 'New Order', to: '/orders', icon: ShoppingBag },
              { label: 'Add Batch', to: '/inventory/batches', icon: Truck },
              { label: 'Customers', to: '/customers', icon: Users },
              { label: 'Reports', to: '/reports', icon: ArrowRight },
            ].map(({ label, to, icon: Icon }) => (
              <Link key={label} to={to} className="flex items-center gap-2 rounded-2xl border border-slate-100 bg-white/80 p-3 text-sm font-black text-slate-700 transition hover:border-sky-200 hover:bg-sky-50">
                <Icon size={17} className="text-sky-600" /> {label}
              </Link>
            ))}
          </div>
          <div className="mt-4 rounded-2xl bg-[#101614] p-4 text-white">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-cyan-300">Latest POS sale</p>
            {recentSales[0] ? (
              <div className="mt-2 flex items-center justify-between gap-3">
                <div>
                  <p className="font-black">{recentSales[0].invoiceNumber}</p>
                  <p className="text-xs text-white/70">{recentSales[0].customerName}</p>
                </div>
                <p className="font-black text-emerald-300">{inr(recentSales[0].total)}</p>
              </div>
            ) : <p className="mt-2 text-sm text-white/70">No sales yet.</p>}
          </div>
        </WidgetCard>
      </div>
    </div>
  )
}
