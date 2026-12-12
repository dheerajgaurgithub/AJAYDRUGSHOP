import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, CheckCheck, Trash2 } from 'lucide-react'
import { useNotifications } from '../context/NotificationContext'
import { PageHeader, Card, Badge, Select, EmptyState } from '../components/common/ui'
import { formatDateTime, titleCase } from '../utils/format'

// Shared styling
const secondaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-slate-300/40'
const dangerBtn =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-red-100 bg-red-50 px-5 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100 focus:outline-none focus-visible:ring-4 focus-visible:ring-red-300/40'
const smallBtn =
  'inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500'

export default function Notifications() {
  const { notifications, unreadCount, markNotificationRead, markAllNotificationsRead, clearNotification, clearAllNotifications } = useNotifications()
  const [filter, setFilter] = useState('all')
  const [readFilter, setReadFilter] = useState('all')

  const rows = useMemo(() => notifications.filter((item) => {
    if (filter !== 'all' && item.type !== filter) return false
    if (readFilter === 'unread' && item.read) return false
    if (readFilter === 'read' && !item.read) return false
    return true
  }), [notifications, filter, readFilter])

  const types = [...new Set(notifications.map((item) => item.type))]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        subtitle={`${unreadCount} unread alerts`}
        actions={
          <>
            <button type="button" className={secondaryBtn} onClick={markAllNotificationsRead}><CheckCheck size={16} /> Mark all read</button>
            <button type="button" className={dangerBtn} onClick={clearAllNotifications}><Trash2 size={16} /> Clear all</button>
          </>
        }
      />

      <Card className="rounded-3xl border border-slate-200/70 bg-white shadow-sm !p-4">
        <div className="grid gap-3 md:grid-cols-2">
          <Select value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="all">All types</option>
            {types.map((type) => <option key={type} value={type}>{titleCase(type)}</option>)}
          </Select>
          <Select value={readFilter} onChange={(event) => setReadFilter(event.target.value)}>
            <option value="all">All read states</option><option value="unread">Unread</option><option value="read">Read</option>
          </Select>
        </div>
      </Card>

      <div className="space-y-3">
        {rows.map((item) => (
          <Card
            key={item.id}
            className={`relative overflow-hidden rounded-2xl border shadow-sm transition hover:shadow-md ${
              item.read ? 'border-slate-200/70 bg-white' : 'border-emerald-200 bg-emerald-50/50'
            }`}
          >
            {/* Unread accent */}
            {!item.read && <div className="absolute inset-y-0 left-0 w-1 bg-emerald-500" />}

            <div className="flex flex-col gap-4 md:flex-row md:items-center">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                  item.read ? 'bg-slate-100 text-slate-400' : 'bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-600/20'
                }`}
              >
                <Bell size={19} />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className={`text-base text-slate-900 ${item.read ? 'font-semibold' : 'font-extrabold'}`}>{item.title}</h3>
                  <Badge tone={item.read ? 'slate' : 'blue'}>{item.read ? 'Read' : 'Unread'}</Badge>
                  <Badge tone="slate">{titleCase(item.type)}</Badge>
                </div>
                <p className="mt-1 text-sm text-slate-600">{item.message}</p>
                <p className="mt-2 text-xs font-medium text-slate-400">{formatDateTime(item.createdAt)}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {item.link && <Link to={item.link} onClick={() => markNotificationRead(item.id)} className={smallBtn}>Open</Link>}
                {!item.read && <button type="button" onClick={() => markNotificationRead(item.id)} className={smallBtn}>Mark read</button>}
                <button
                  type="button"
                  onClick={() => clearNotification(item.id)}
                  aria-label="Delete notification"
                  title="Delete"
                  className="rounded-xl bg-red-50 px-3 py-2 text-red-500 transition hover:bg-red-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {!rows.length && <EmptyState title="No notifications" message="You are all caught up." />}
    </div>
  )
}