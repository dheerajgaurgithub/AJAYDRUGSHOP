import { Link } from 'react-router-dom'
import { Pill, Phone, Mail, MapPin, Navigation } from 'lucide-react'
import { useCatalog } from '../../context/CatalogContext'

// Shared green and white styles
const linkCls = 'text-gray-600 hover:text-green-700 hover:underline'
const colTitle = 'text-sm font-semibold text-green-800'

export default function Footer() {
  const { categories, business: BUSINESS, mapsDirectionsUrl: MAPS_DIRECTIONS_URL } = useCatalog()
  return (
    <footer className="mt-20 bg-white text-gray-700">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        {/* Brand */}
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-md bg-green-700 text-white">
              <Pill size={20} />
            </span>
            <span className="text-lg font-bold text-green-800">{BUSINESS.name}</span>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-gray-600">
            {BUSINESS.tagline}. Genuine medicines and healthcare products delivered to your doorstep.
          </p>
          <div className="mt-5 space-y-2.5 text-sm">
            <p className="flex items-start gap-2.5">
              <MapPin size={15} className="mt-0.5 shrink-0 text-green-700" />
              <span>{BUSINESS.addressOneLine}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Phone size={15} className="shrink-0 text-green-700" />
              <a href={BUSINESS.phoneHref} className="hover:text-green-700">{BUSINESS.phoneDisplay}</a>
            </p>
            <p className="flex items-center gap-2.5">
              <Mail size={15} className="shrink-0 text-green-700" />
              <a href={BUSINESS.emailHref} className="break-all hover:text-green-700">{BUSINESS.email}</a>
            </p>
            <a
              href={MAPS_DIRECTIONS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2"
            >
              <Navigation size={14} /> Get Directions
            </a>
          </div>
        </div>

        {/* Quick links */}
        <div>
          <h4 className={colTitle}>Quick Links</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            {[
              ['Home', '/'], ['Shop Medicines', '/shop'], ['Categories', '/categories'],
              ['About Us', '/about'], ['Contact Us', '/contact'], ['My Account', '/account'],
              ['My Orders', '/account/orders'], ['Cart', '/cart'],
            ].map(([label, to]) => (
              <li key={to}>
                <Link to={to} className={linkCls}>{label}</Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Categories */}
        <div>
          <h4 className={colTitle}>Shop Categories</h4>
          <ul className="mt-4 grid grid-cols-1 gap-2.5 text-sm">
            {categories.slice(0, 9).map((c) => (
              <li key={c.id}>
                <Link to={`/shop?category=${c.id}`} className={linkCls}>
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Policies */}
        <div>
          <h4 className={colTitle}>Policies</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            {[
              ['Terms & Conditions', '/terms'],
              ['Privacy Policy', '/privacy-policy'],
              ['Return & Refund Policy', '/privacy-policy#refunds'],
              ['Prescription Policy', '/prescription-policy'],
            ].map(([label, to]) => (
              <li key={to}>
                <Link to={to} className={linkCls}>{label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="bg-green-50">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-gray-600 sm:flex-row sm:px-6">
          <p>&copy; {new Date().getFullYear()} {BUSINESS.name}. All rights reserved.</p>
          <p>{BUSINESS.addressOneLine}</p>
        </div>
      </div>
    </footer>
  )
}
