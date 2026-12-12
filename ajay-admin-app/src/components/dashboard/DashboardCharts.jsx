import { useMemo } from 'react'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { Card } from '../common/ui'
import { chartColors } from '../../utils/constants'
import { formatDate, inr, toISODate, titleCase } from '../../utils/format'

const ChartCard = ({ title, subtitle, children, className = '' }) => (
  <Card className={className}>
    <div className="mb-4">
      <h3 className="font-black text-slate-900">{title}</h3>
      {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
    </div>
    <div className="h-72">{children}</div>
  </Card>
)

const tooltipStyle = {
  borderRadius: 14,
  border: '1px solid rgba(148,163,184,0.3)',
  background: 'rgba(255,255,255,0.95)',
  boxShadow: '0 12px 30px rgba(15,23,42,0.12)',
  fontSize: 12,
  fontWeight: 700,
}

export default function DashboardCharts({ sales, orders, products, batches, categories }) {
  const revenueByDay = useMemo(() => {
    const map = new Map()
    const push = (date, amount) => {
      const key = toISODate(date)
      map.set(key, (map.get(key) || 0) + amount)
    }
    sales.forEach((sale) => push(sale.saleDate, sale.total || 0))
    orders.filter((order) => order.status === 'delivered').forEach((order) => push(order.orderDate, order.totalAmount || order.items.reduce((sum, item) => sum + item.price * item.quantity, 0)))
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).slice(-14).map(([date, revenue]) => ({ date: formatDate(date), revenue }))
  }, [sales, orders])

  const orderStatusData = useMemo(() => {
    const counts = orders.reduce((acc, order) => ({ ...acc, [order.status]: (acc[order.status] || 0) + 1 }), {})
    return Object.entries(counts).map(([name, value]) => ({ name: titleCase(name), value }))
  }, [orders])

  const topProducts = useMemo(() => {
    const counts = {}
    ;[...sales.flatMap((sale) => sale.items), ...orders.flatMap((order) => order.items)].forEach((item) => {
      counts[item.name] = (counts[item.name] || 0) + (Number(item.quantity) || 0)
    })
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, value]) => ({ name, value }))
  }, [sales, orders])

  const paymentData = useMemo(() => {
    const counts = [...sales, ...orders].reduce((acc, record) => {
      const method = record.paymentMethod || 'other'
      return { ...acc, [method]: (acc[method] || 0) + 1 }
    }, {})
    return Object.entries(counts).map(([name, value]) => ({ name: titleCase(name), value }))
  }, [sales, orders])

  const inventoryData = useMemo(() => {
    return categories.map((category) => ({
      name: category.name,
      value: batches.filter((batch) => products.find((product) => product.id === batch.productId)?.categoryId === category.id).reduce((sum, batch) => sum + (Number(batch.quantity) || 0), 0),
    })).filter((item) => item.value > 0)
  }, [categories, batches, products])

  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <ChartCard title="Revenue Trend" subtitle="POS sales plus delivered orders, last 14 days">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={revenueByDay} margin={{ left: -18, right: 8, top: 8 }}>
            <defs>
              <linearGradient id="revenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0ea5e9" stopOpacity={0.45} />
                <stop offset="100%" stopColor="#0ea5e9" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} />
            <YAxis tick={{ fontSize: 11, fill: '#64748b' }} tickFormatter={(value) => `₹${value}`} />
            <Tooltip contentStyle={tooltipStyle} formatter={(value) => inr(value)} />
            <Area type="monotone" dataKey="revenue" stroke="#0284c7" strokeWidth={3} fill="url(#revenue)" />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Order Status" subtitle="Current order pipeline">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={orderStatusData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={3}>
              {orderStatusData.map((_, index) => <Cell key={index} fill={chartColors[index % chartColors.length]} />)}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Top Selling Medicines" subtitle="Units sold across POS and orders">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={topProducts} margin={{ left: -18, right: 8, top: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} interval={0} angle={-18} textAnchor="end" height={55} />
            <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
            <Tooltip contentStyle={tooltipStyle} />
            <Bar dataKey="value" fill="#0ea5e9" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Payment Methods" subtitle="Count across sales and orders">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={paymentData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={88}>
              {paymentData.map((_, index) => <Cell key={index} fill={chartColors[(index + 2) % chartColors.length]} />)}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Inventory by Category" subtitle="Current batch quantities" className="xl:col-span-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={inventoryData} margin={{ left: -18, right: 8, top: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} interval={0} angle={-18} textAnchor="end" height={55} />
            <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
            <Tooltip contentStyle={tooltipStyle} />
            <Bar dataKey="value" fill="#34d399" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  )
}
