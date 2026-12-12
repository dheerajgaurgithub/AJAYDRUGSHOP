import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Bell, CalendarDays, ChevronDown, Menu, Plus, Search, Settings2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import { useShop } from '../../context/ShopContext'
import { Avatar, Badge } from '../common/ui'
import { formatDateTime, titleCase } from '../../utils/format'

const quickLinks = [
  { label: 'Add Medicine', to: '/products/add', icon: Plus },
  { label: 'Add Batch', to: '/inventory/batches', icon: Settings2 },
  { label: 'Reports', to: '/reports', icon: Search },
]

export const Topbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth()
  const { notifications, unreadCount, markAllNotificationsRead, markNotificationRead } = useNotifications()
  const { state } = useShop()
  const navigate = useNavigate()
  const location = useLocation()
  const [query, setQuery] = useState('')
  const [showNotifications, setShowNotifications] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [showQuick, setShowQuick] = useState(false)
  const containerRef = useRef(null)

  useEffect(() => {
    const handler = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setShowNotifications(false)
        setShowProfile(false)
        setShowQuick(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const pageName = location.pathname.split('/').filter(Boolean).map(titleCase).join(' / ') || 'Dashboard'
  const recentNotifications = notifications.slice(0, 6)

  return (
    <header className="sticky top-0 z-20 border-b border-[#e5dcd6] bg-[#f3ece9]/85 backdrop-blur-xl">
      <div ref={containerRef} className="flex h-[76px] items-center gap-3 px-4 md:px-6">
        <button type="button" onClick={onMenuClick} className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 shadow-sm lg:hidden">
          <Menu size={18} />
        </button>

        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#ec6745]">AJAY DRUG SHOP</p>
          <h2 className="truncate text-lg font-black text-[#202725] md:text-xl">{pageName}</h2>
        </div>

        <div className="hidden max-w-md flex-1 md:block">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && query.trim()) navigate(`/products?search=${encodeURIComponent(query.trim())}`)
              }}
              placeholder="Search medicines, orders, customers..."
              className="input !rounded-full !py-2.5 !pl-11 !pr-4"
            />
          </div>
        </div>

        <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 shadow-sm xl:flex">
          <CalendarDays size={15} className="text-[#234e4b]" />
          {formatDateTime(new Date())}
        </div>

        <div className="relative">
          <button type="button" onClick={() => setShowQuick((value) => !value)} className="btn btn-primary hidden !px-3.5 !py-2.5 sm:inline-flex">
            <Plus size={16} /> Quick Actions
          </button>
          {showQuick && (
            <div className="glass absolute right-0 top-12 w-52 rounded-2xl p-2 shadow-2xl">
              {quickLinks.map(({ label, to, icon: Icon }) => (
                <button key={to} type="button" onClick={() => { navigate(to); setShowQuick(false) }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#202725] hover:bg-[#f3ece9]">
                  <Icon size={16} className="text-[#ec6745]" /> {label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative">
          <button type="button" onClick={() => setShowNotifications((value) => !value)} className="relative rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 shadow-sm">
            <Bell size={18} />
            {unreadCount > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-black text-white">{unreadCount}</span>}
          </button>
          {showNotifications && (
            <div className="glass absolute right-0 top-14 w-[min(92vw,390px)] rounded-3xl p-3 shadow-2xl">
              <div className="mb-2 flex items-center justify-between px-2">
                <h3 className="font-black text-slate-900">Notifications</h3>
                <button type="button" onClick={markAllNotificationsRead} className="text-xs font-bold text-[#ec6745] hover:underline">Mark all read</button>
              </div>
              <div className="max-h-96 space-y-2 overflow-y-auto scrollbar-thin">
                {recentNotifications.length ? recentNotifications.map((item) => (
                  <button key={item.id} type="button" onClick={() => { markNotificationRead(item.id); if (item.link) navigate(item.link); setShowNotifications(false) }} className={`w-full rounded-2xl p-3 text-left transition hover:bg-[#f3ece9] ${item.read ? 'bg-white/70' : 'bg-[#f7f1ee]'}`}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-slate-900">{item.title}</p>
                        <p className="mt-1 text-xs text-slate-500">{item.message}</p>
                      </div>
                      {!item.read && <span className="mt-1 h-2 w-2 rounded-full bg-[#ec6745]" />}
                    </div>
                    <p className="mt-2 text-[10px] font-bold uppercase tracking-wide text-slate-400">{formatDateTime(item.createdAt)}</p>
                  </button>
                )) : <p className="p-4 text-sm text-slate-500">No notifications.</p>}
              </div>
              <button type="button" onClick={() => { navigate('/notifications'); setShowNotifications(false) }} className="mt-2 w-full rounded-xl bg-[#234e4b] px-3 py-2 text-xs font-bold text-white">View all notifications</button>
            </div>
          )}
        </div>

        <div className="relative">
          <button type="button" onClick={() => setShowProfile((value) => !value)} className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 pr-3 shadow-sm">
            <Avatar name={user?.name || state.settings.shop.name} image={user?.avatar || ''} className="h-9 w-9 rounded-xl" />
            <span className="hidden text-left md:block">
              <span className="block max-w-28 truncate text-sm font-black text-slate-900">{user?.name || 'Admin'}</span>
              <span className="block text-[11px] font-semibold text-slate-500">{titleCase(user?.role || 'owner')}</span>
            </span>
            <ChevronDown size={16} className="text-slate-400" />
          </button>
          {showProfile && (
            <div className="glass absolute right-0 top-14 w-60 rounded-3xl p-3 shadow-2xl">
              <div className="border-b border-slate-100 px-2 pb-3">
                <p className="font-black text-slate-900">{user?.name}</p>
                <p className="truncate text-xs text-slate-500">{user?.email}</p>
                <Badge tone="blue">{titleCase(user?.role || 'owner')}</Badge>
              </div>
              <button type="button" onClick={() => { navigate('/settings'); setShowProfile(false) }} className="mt-2 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-[#202725] hover:bg-[#f3ece9]">Profile & Settings</button>
              <button type="button" onClick={() => { logout(); navigate('/login') }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50">Logout</button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
