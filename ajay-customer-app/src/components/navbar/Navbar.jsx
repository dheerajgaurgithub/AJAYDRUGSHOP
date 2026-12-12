import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, Search, ShoppingCart, User, ChevronDown, LogOut, Pill, Phone } from 'lucide-react'
import { useCatalog } from '../../context/CatalogContext'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/categories', label: 'Categories' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
]

// Shared green and white styles
const btnPrimary = 'inline-flex items-center justify-center gap-1.5 rounded-md bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800'
const btnOutline = 'inline-flex items-center justify-center gap-1.5 rounded-md border border-green-700 bg-white px-4 py-2 text-sm font-medium text-green-700 hover:bg-green-50'
const inputField = 'min-w-0 flex-1 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-green-700 focus:outline-none focus:ring-1 focus:ring-green-700'
const iconBtn = 'rounded-md p-2 text-gray-700 hover:bg-green-50 hover:text-green-700'

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [profileOpen, setProfileOpen] = useState(false)
  const { business: BUSINESS } = useCatalog()
  const { user, logout } = useAuth()
  const { itemCount } = useCart()
  const navigate = useNavigate()

  const submitSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`)
      setSearchOpen(false)
      setMobileOpen(false)
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2" onClick={() => setMobileOpen(false)}>
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-green-700 text-white">
            <Pill size={20} />
          </span>
          <span className="leading-tight">
            <span className="block text-[15px] font-bold text-green-800">AJAY DRUG SHOP</span>
            <span className="block text-[10px] text-gray-500">Your Health, Our Priority</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 lg:flex">
          {navLinks.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) =>
                `rounded-md px-3 py-2 text-sm font-medium ${
                  isActive ? 'bg-green-50 text-green-700' : 'text-gray-700 hover:text-green-700'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button onClick={() => setSearchOpen((v) => !v)} className={iconBtn} aria-label="Search">
            <Search size={19} />
          </button>

          <Link to="/cart" className={`${iconBtn} relative`} aria-label="Cart">
            <ShoppingCart size={19} />
            {itemCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-green-700 px-1 text-[10px] font-bold text-white">
                {itemCount}
              </span>
            )}
          </Link>

          <a href={BUSINESS.phoneHref} className={`${btnPrimary} !hidden sm:!inline-flex`}>
            <Phone size={15} /> Call Now
          </a>

          {user ? (
            <div className="relative">
              <button
                onClick={() => setProfileOpen((v) => !v)}
                className="flex items-center gap-2 rounded-md border border-gray-300 bg-white py-1 pl-1 pr-2 hover:border-green-700"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-green-700 text-xs font-bold text-white">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="hidden max-w-[90px] truncate text-sm font-medium text-gray-800 sm:block">
                  {user.name.split(' ')[0]}
                </span>
                <ChevronDown size={14} className={`text-gray-500 transition ${profileOpen ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence>
                {profileOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.97 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 z-50 mt-2 w-52 overflow-hidden rounded-md border border-gray-200 bg-white shadow-md"
                    >
                      <div className="border-b border-gray-200 px-4 py-3">
                        <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                        <p className="truncate text-xs text-gray-500">{user.email}</p>
                      </div>
                      {[
                        { to: '/account', label: 'My Account' },
                        { to: '/account/profile', label: 'My Profile' },
                        { to: '/account/addresses', label: 'Saved Addresses' },
                        { to: '/account/orders', label: 'My Orders' },
                        { to: '/account/prescriptions', label: 'Prescription Records' },
                      ].map((item) => (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => setProfileOpen(false)}
                          className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-green-50 hover:text-green-700"
                        >
                          {item.label}
                        </Link>
                      ))}
                      <button
                        onClick={() => { setProfileOpen(false); logout() }}
                        className="flex w-full items-center gap-2 border-t border-gray-200 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                      >
                        <LogOut size={15} /> Logout
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/login" className={btnOutline}>
                <User size={15} /> Login
              </Link>
              <Link to="/signup" className={btnPrimary}>
                Sign Up
              </Link>
            </div>
          )}

          <button onClick={() => setMobileOpen((v) => !v)} className={`${iconBtn} lg:hidden`} aria-label="Menu">
            {mobileOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>

      {/* Search bar */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-gray-200"
          >
            <form onSubmit={submitSearch} className="mx-auto flex max-w-7xl gap-2 px-4 py-3 sm:px-6">
              <input
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search medicines, brands, categories..."
                className={inputField}
              />
              <button type="submit" className={btnPrimary}>Search</button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-gray-200 bg-white lg:hidden"
          >
            <nav className="flex flex-col gap-1 px-4 py-4">
              {navLinks.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-md px-3 py-2.5 text-sm font-medium ${
                      isActive ? 'bg-green-50 text-green-700' : 'text-gray-700 hover:bg-green-50'
                    }`
                  }
                >
                  {l.label}
                </NavLink>
              ))}
              <form onSubmit={submitSearch} className="mt-2 flex gap-2">
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search medicines..."
                  className={inputField}
                />
                <button type="submit" className={btnPrimary}>Go</button>
              </form>
              {!user && (
                <div className="mt-3 flex gap-2">
                  <Link to="/login" onClick={() => setMobileOpen(false)} className={`${btnOutline} flex-1`}>Login</Link>
                  <Link to="/signup" onClick={() => setMobileOpen(false)} className={`${btnPrimary} flex-1`}>Sign Up</Link>
                </div>
              )}
              <a href={BUSINESS.phoneHref} className={`${btnOutline} mt-3 !py-3`}>
                <Phone size={16} /> Call Now: {BUSINESS.phoneDisplay}
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}