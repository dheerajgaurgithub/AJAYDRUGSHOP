import { NavLink, Outlet } from 'react-router-dom'
import {
  LayoutDashboard, User, MapPin, Package, FileText, KeyRound, LogOut,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const links = [
  { to: '/account', label: 'My Account', icon: LayoutDashboard, end: true },
  { to: '/account/profile', label: 'My Profile', icon: User },
  { to: '/account/addresses', label: 'Saved Addresses', icon: MapPin },
  { to: '/account/orders', label: 'My Orders', icon: Package },
  { to: '/account/prescriptions', label: 'Prescription Records', icon: FileText },
  { to: '/account/password', label: 'Change Password', icon: KeyRound },
]

export default function AccountLayout() {
  const { user, logout } = useAuth()

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 text-gray-700 sm:px-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-green-800 sm:text-3xl">My Account</h1>
        <p className="mt-1 text-gray-500">Welcome back, {user?.name}</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[250px_1fr]">
        {/* Sidebar */}
        <aside className="h-fit min-w-0 rounded-md border border-gray-200 bg-white p-3 lg:sticky lg:top-24">
          <div className="mb-3 flex items-center gap-3 border-b border-gray-200 px-3 pb-4 pt-2">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-700 text-lg font-bold text-white">
              {user?.name?.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-gray-900">{user?.name}</p>
              <p className="truncate text-xs text-gray-500">{user?.mobile}</p>
            </div>
          </div>
          <nav className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
            {links.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2.5 text-sm font-medium ${
                    isActive
                      ? 'bg-green-700 text-white'
                      : 'text-gray-700 hover:bg-green-50 hover:text-green-700'
                  }`
                }
              >
                <Icon size={17} /> {label}
              </NavLink>
            ))}
            <button
              onClick={logout}
              className="flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 lg:w-full"
            >
              <LogOut size={17} /> Logout
            </button>
          </nav>
        </aside>

        <div className="min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  )
}