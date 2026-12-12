import { useMemo, useState } from 'react'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { Download, FileBarChart } from 'lucide-react'
import { useShop, orderAmount } from '../context/ShopContext'
import { PageHeader, Card, Select, Input, EmptyState } from '../components/common/ui'
import { downloadCSV } from '../utils/csv'
import { addDays, formatDate, inr, titleCase, toISODate } from '../utils/format'
import { chartColors } from '../utils/constants'
import { batchHealth, daysToExpiry, sellableQuantity } from '../utils/inventory'

// Shared styling
const secondaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-slate-300/40'
const cardClass = 'rounded-3xl border border-slate-200/70 bg-white shadow-sm'
const th = 'whitespace-nowrap px-4 py-3 text-left text-xs font-semibold text-slate-500'
const td = 'px-4 py-3 align-middle text-sm text-slate-700'

const tooltipStyle = { borderRadius: 14, border: '1px solid rgba(148,163,184,0.3)', background: 'rgba(255,255,255,0.97)', fontSize: 12, fontWeight: 700, boxShadow: '0 8px 24px rgba(15,23,42,0.08)' }

export default function Reports() {
  const { state } = useShop()
  const [range, setRange] = useState('30')
  const [customStart, setCustomStart] = useState(() => toISODate(addDays(-30)))
  const [customEnd, setCustomEnd] = useState(() => toISODate(addDays(0)))

  const bounds = useMemo(() => {
    const now = addDays(0)
    let start = addDays(0, now)
    if (range === 'today') start.setHours(0, 0, 0, 0)
    else if (range === '7') start = addDays(-7, now)
    else if (range === '30') start = addDays(-30, now)
    else if (range === 'month') start = new Date(now.getFullYear(), now.getMonth(), 1)
    else if (range === 'year') start = new Date(now.getFullYear(), 0, 1)
    else start = new Date(customStart)
    const end = range === 'custom' ? new Date(customEnd) : now
    end.setHours(23, 59, 59, 999)
    return { start, end }
  }, [range, customStart, customEnd])

  const filtered = useMemo(() => {
    const isInRange = (date) => {
      const value = new Date(date)
      return value >= bounds.start && value <= bounds.end
    }
    return {
      sales: state.sales.filter((sale) => isInRange(sale.saleDate)),
      deliveredOrders: state.orders.filter((order) => order.status === 'delivered' && isInRange(order.orderDate)),
      ordersInRange: state.orders.filter((order) => isInRange(order.orderDate)),
      returns: state.returns.filter((item) => isInRange(item.requestDate)),
    }
  }, [state.sales, state.orders, state.returns, bounds])

  const revenueEvents = useMemo(() => [
    ...filtered.sales.map((sale) => ({ date: sale.saleDate, amount: sale.total || 0, type: 'pos', record: sale })),
    ...filtered.deliveredOrders.map((order) => ({ date: order.orderDate, amount: orderAmount(order), type: 'order', record: order })),
  ], [filtered])

  const revenue = revenueEvents.reduce((sum, event) => sum + event.amount, 0)
  const cogs = useMemo(() => {
    let cost = 0
    filtered.sales.forEach((sale) => sale.items.forEach((item) => {
      const product = state.products.find((entry) => entry.id === item.productId)
      cost += (Number(product?.purchasePrice) || 0) * item.quantity
    }))
    filtered.deliveredOrders.forEach((order) => order.items.forEach((item) => {
      const product = state.products.find((entry) => entry.id === item.productId)
      cost += (Number(product?.purchasePrice) || 0) * item.quantity
    }))
    return cost
  }, [filtered, state.products])
  const grossProfit = revenue - cogs

  const revenueSeries = useMemo(() => {
    const map = new Map()
    revenueEvents.forEach((event) => {
      const key = toISODate(event.date)
      map.set(key, (map.get(key) || 0) + event.amount)
    })
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([date, amount]) => ({ date: formatDate(date), revenue: amount }))
  }, [revenueEvents])

  const salesByCategory = useMemo(() => {
    const map = {}
    const addItems = (items) => items.forEach((item) => {
      const product = state.products.find((entry) => entry.id === item.productId)
      const category = state.categories.find((entry) => entry.id === product?.categoryId)?.name || 'Other'
      const value = item.price * item.quantity
      map[category] = (map[category] || 0) + value
    })
    filtered.sales.forEach((sale) => addItems(sale.items))
    filtered.deliveredOrders.forEach((order) => addItems(order.items))
    return Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value)
  }, [filtered, state.products, state.categories])

  const topProducts = useMemo(() => {
    const map = {}
    const addItems = (items) => items.forEach((item) => { map[item.name] = (map[item.name] || 0) + item.quantity })
    filtered.sales.forEach((sale) => addItems(sale.items))
    filtered.deliveredOrders.forEach((order) => addItems(order.items))
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([name, value]) => ({ name, value }))
  }, [filtered])

  const paymentBreakdown = useMemo(() => {
    const map = {}
    filtered.sales.forEach((sale) => { map[sale.paymentMethod] = (map[sale.paymentMethod] || 0) + sale.total })
    filtered.deliveredOrders.forEach((order) => { map[order.paymentMethod] = (map[order.paymentMethod] || 0) + orderAmount(order) })
    return Object.entries(map).map(([name, value]) => ({ name: titleCase(name), value }))
  }, [filtered])

  const orderStatus = useMemo(() => {
    const map = {}
    filtered.ordersInRange.forEach((order) => { map[order.status] = (map[order.status] || 0) + 1 })
    return Object.entries(map).map(([name, value]) => ({ name: titleCase(name), value }))
  }, [filtered])

  const stockValuation = useMemo(() => state.batches.map((batch) => {
    const product = state.products.find((item) => item.id === batch.productId)
    return { name: product?.name || 'Unknown', value: sellableQuantity(batch) * (Number(batch.purchasePrice) || 0), quantity: sellableQuantity(batch) }
  }).sort((a, b) => b.value - a.value).slice(0, 8), [state.batches, state.products])

  const lowStockRows = state.batches.map((batch) => ({ ...batch, product: state.products.find((item) => item.id === batch.productId), qty: sellableQuantity(batch), health: batchHealth(batch, state.settings.operations.lowStockThreshold, state.settings.operations.expiryAlertThresholdDays) })).filter((batch) => ['low-stock', 'out-of-stock'].includes(batch.health))
  const expiryRows = state.batches.map((batch) => ({ ...batch, product: state.products.find((item) => item.id === batch.productId), qty: sellableQuantity(batch), days: daysToExpiry(batch) })).filter((batch) => batch.days !== null && batch.days <= state.settings.operations.expiryAlertThresholdDays && batch.qty > 0).sort((a, b) => a.days - b.days)
  const returnRows = filtered.returns
  const customerRows = state.customers.map((customer) => ({
    name: customer.name,
    mobile: customer.mobile,
    orders: state.orders.filter((order) => order.customerId === customer.id && order.status !== 'cancelled').length,
    value: state.orders.filter((order) => order.customerId === customer.id && order.status !== 'cancelled').reduce((sum, order) => sum + orderAmount(order), 0),
  })).sort((a, b) => b.value - a.value)

  const exportSummary = () => downloadCSV('ajay-report-summary.csv', [{
    range,
    revenue: Math.round(revenue),
    estimatedCogs: Math.round(cogs),
    grossProfitEstimate: Math.round(grossProfit),
    orders: filtered.ordersInRange.length,
    sales: filtered.sales.length,
  }])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        subtitle="Business estimates based on sales, orders, inventory and returns."
        actions={<button type="button" className={secondaryBtn} onClick={exportSummary}><Download size={16} /> Export Summary</button>}
      />

      {/* Range selector */}
      <Card className={`${cardClass} !p-4`}>
        <div className="grid items-center gap-3 md:grid-cols-[1fr_1fr_1fr_1fr_auto]">
          <Select value={range} onChange={(event) => setRange(event.target.value)}>
            <option value="today">Today</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="month">This month</option><option value="year">This year</option><option value="custom">Custom range</option>
          </Select>
          {range === 'custom' && (
            <>
              <Input type="date" value={customStart} onChange={(event) => setCustomStart(event.target.value)} />
              <Input type="date" value={customEnd} onChange={(event) => setCustomEnd(event.target.value)} />
            </>
          )}
          <div className="rounded-2xl bg-gradient-to-br from-emerald-700 to-teal-900 px-5 py-3 text-white shadow-md shadow-emerald-900/10 md:col-span-2">
            <p className="text-xs font-medium text-emerald-100/80">Revenue in selected range</p>
            <p className="text-xl font-extrabold text-emerald-200">{inr(revenue)}</p>
          </div>
        </div>
      </Card>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Revenue" value={inr(revenue)} accent="bg-emerald-500" />
        <Stat label="Estimated COGS" value={inr(cogs)} accent="bg-amber-400" />
        <Stat label="Gross Profit Estimate" value={inr(grossProfit)} accent="bg-teal-500" />
        <Stat label="Orders in Range" value={filtered.ordersInRange.length} accent="bg-slate-400" />
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <ChartCard title="Revenue Over Time">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={revenueSeries}>
              <defs>
                <linearGradient id="reportRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#10b981" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} tickFormatter={(v) => `₹${v}`} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => inr(v)} />
              <Area type="monotone" dataKey="revenue" stroke="#059669" strokeWidth={3} fill="url(#reportRevenue)" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Sales by Category">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={salesByCategory} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={2}>
                {salesByCategory.map((_, i) => <Cell key={i} fill={chartColors[i % chartColors.length]} />)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => inr(v)} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Top Selling Medicines">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topProducts} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(16,185,129,0.06)' }} />
              <Bar dataKey="value" fill="#10b981" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Payment Breakdown">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={paymentBreakdown} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85} paddingAngle={2}>
                {paymentBreakdown.map((_, i) => <Cell key={i} fill={chartColors[(i + 3) % chartColors.length]} />)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => inr(v)} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Order Status">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={orderStatus.map((item) => ({ name: item.name, orders: item.value }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="orders" stroke="#059669" strokeWidth={3} dot={{ r: 4, fill: '#059669', strokeWidth: 0 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Stock Valuation">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stockValuation} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} tickFormatter={(v) => `₹${v}`} axisLine={false} tickLine={false} />
              <YAxis dataKey="name" type="category" width={130} tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(16,185,129,0.06)' }} />
              <Bar dataKey="value" fill="#34d399" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <ReportTable title="Best Selling Medicines" headers={['Product', 'Units']} rows={topProducts.map((item) => [item.name, item.value])} onExport={() => downloadCSV('best-sellers.csv', topProducts)} />
        <ReportTable title="Low Stock Report" headers={['Product', 'Batch', 'Qty', 'Min']} rows={lowStockRows.map((batch) => [batch.product?.name, batch.batchNumber, batch.qty, batch.minStock || state.settings.operations.lowStockThreshold])} onExport={() => downloadCSV('low-stock.csv', lowStockRows.map((batch) => ({ product: batch.product?.name, batch: batch.batchNumber, qty: batch.qty })))} />
        <ReportTable title="Expiry Report" headers={['Product', 'Batch', 'Expiry', 'Days Left', 'Qty']} rows={expiryRows.map((batch) => [batch.product?.name, batch.batchNumber, formatDate(batch.expiryDate), batch.days, batch.qty])} onExport={() => downloadCSV('expiry-report.csv', expiryRows.map((batch) => ({ product: batch.product?.name, batch: batch.batchNumber, expiry: batch.expiryDate, daysLeft: batch.days })))} />
        <ReportTable title="Customer Report" headers={['Customer', 'Mobile', 'Orders', 'Value']} rows={customerRows.map((customer) => [customer.name, customer.mobile, customer.orders, inr(customer.value)])} onExport={() => downloadCSV('customer-report.csv', customerRows)} />
        <ReportTable title="Returns Report" headers={['Return', 'Order', 'Product', 'Status', 'Refund']} rows={returnRows.map((item) => [item.id, item.orderId, item.productName, titleCase(item.status), titleCase(item.refundStatus)])} onExport={() => downloadCSV('returns-report.csv', returnRows)} />
        <ReportTable title="Profit Estimate" headers={['Metric', 'Amount']} rows={[['Revenue', inr(revenue)], ['Estimated COGS', inr(cogs)], ['Gross profit estimate', inr(grossProfit)], ['Gross margin', `${revenue ? Math.round((grossProfit / revenue) * 100) : 0}%`]]} onExport={exportSummary} />
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-sm text-amber-800">
        <FileBarChart size={20} className="mt-0.5 shrink-0 text-amber-600" />
        <p>Revenue, COGS and profit figures are estimates. Net profit, taxes, refunds and operating expenses are not fully modelled yet.</p>
      </div>
      {!revenueEvents.length && <EmptyState title="No report data" message="Select a different date range." />}
    </div>
  )
}

const Stat = ({ label, value, accent = 'bg-emerald-500' }) => (
  <Card className={`${cardClass} relative overflow-hidden`}>
    <div className={`absolute inset-y-0 left-0 w-1 ${accent}`} />
    <p className="pl-2 text-xs font-semibold text-slate-500">{label}</p>
    <p className="mt-2 pl-2 text-2xl font-extrabold text-slate-900">{value}</p>
  </Card>
)

const ChartCard = ({ title, children }) => (
  <Card className={cardClass}>
    <div className="mb-4"><h3 className="text-lg font-extrabold text-slate-900">{title}</h3></div>
    <div className="h-72">{children}</div>
  </Card>
)

const ReportTable = ({ title, headers, rows, onExport }) => (
  <Card className={`${cardClass} overflow-hidden !p-0`}>
    <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
      <h3 className="text-lg font-extrabold text-slate-900">{title}</h3>
      <button
        type="button"
        onClick={onExport}
        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
      >
        <Download size={14} /> CSV
      </button>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] border-collapse">
        <thead className="border-b border-slate-200 bg-slate-50/80">
          <tr>{headers.map((header) => <th key={header} className={th}>{header}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.slice(0, 20).map((row, index) => (
            <tr key={index} className="transition hover:bg-emerald-50/40">
              {row.map((cell, cellIndex) => <td key={cellIndex} className={td}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    {!rows.length && <p className="p-6 text-center text-sm text-slate-500">No data.</p>}
  </Card>
)