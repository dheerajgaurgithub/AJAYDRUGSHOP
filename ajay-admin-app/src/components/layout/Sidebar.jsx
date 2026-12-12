import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Package, Pill, FolderTree, ClipboardList, FileCheck, Receipt, Boxes,
  AlertTriangle, CalendarClock, Users, RotateCcw, BarChart3, Globe,
  Bell, UserCog, Settings, LogOut, X,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import { useShop } from '../../context/ShopContext'
import { Badge } from '../common/ui'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/products', label: 'Products / Medicines', icon: Package },
  { to: '/products/add', label: 'Add New Medicine', icon: Pill },
  { to: '/categories', label: 'Categories', icon: FolderTree },
  { to: '/orders', label: 'Orders', icon: ClipboardList },
  { to: '/prescriptions', label: 'Prescription Verification', icon: FileCheck },
  { to: '/sales', label: 'Sales & Billing', icon: Receipt },
  { to: '/inventory', label: 'Inventory', icon: Boxes },
  { to: '/inventory/batches', label: 'Batch Management', icon: Boxes },
  { to: '/inventory/low-stock', label: 'Low Stock', icon: AlertTriangle },
  { to: '/inventory/expiring', label: 'Expiring Medicines', icon: CalendarClock },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/returns', label: 'Returns & Refunds', icon: RotateCcw },
  { to: '/reports', label: 'Reports & Analytics', icon: BarChart3 },
  { to: '/website-management', label: 'Website Management', icon: Globe },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/staff', label: 'Staff Management', icon: UserCog },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export const Sidebar = ({ collapsed = false, mobileOpen = false, onCloseMobile, onToggleCollapse }) => {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const { unreadCount } = useNotifications()
  const { state } = useShop()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <>
      {mobileOpen && <div className="fixed inset-0 z-30 bg-slate-950/50 backdrop-blur-sm lg:hidden" onClick={onCloseMobile} />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-[#173533] bg-gradient-to-b from-[#2a5b57] via-[#234e4b] to-[#1d403d] text-[#f3ece9] transition-all duration-300 ${
          collapsed ? 'w-[86px]' : 'w-[280px]'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
      >
        <div className={`flex h-20 items-center border-b border-white/10 ${collapsed ? 'justify-center px-3' : 'justify-between px-5'}`}>
          <button type="button" onClick={onToggleCollapse} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} className="flex items-center gap-3 overflow-hidden text-left">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#ec6745] to-[#f0a58f] text-white shadow-lg shadow-[#ec6745]/30">
              <Pill size={22} strokeWidth={2.5} />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-black tracking-wide text-white">AJAY DRUG SHOP</p>
                <p className="truncate text-[11px] text-[#e5dcd6]/80">{state.settings.shop.tagline}</p>
              </div>
            )}
          </button>
          <button type="button" className="rounded-lg p-2 text-slate-300 hover:bg-white/10 lg:hidden" onClick={onCloseMobile}>
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-scroll flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              title={collapsed ? label : undefined}
              onClick={onCloseMobile}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''} ${collapsed ? 'justify-center px-0' : ''}`}
            >
              <Icon size={19} className="shrink-0" />
              {!collapsed && <span className="truncate">{label}</span>}
              {!collapsed && label === 'Notifications' && unreadCount > 0 && <Badge tone="red">{unreadCount}</Badge>}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/10 p-3">
          <button type="button" onClick={handleLogout} title={collapsed ? 'Logout' : undefined} className={`sidebar-link w-full ${collapsed ? 'justify-center px-0' : ''}`}>
            <LogOut size={19} className="shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>
    </>
  )
}
