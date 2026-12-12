import { Link } from 'react-router-dom'
import { Home } from 'lucide-react'
import { Card } from '../components/common/ui'

export default function NotFound() {
  return (
    <div className="relative flex min-h-[70vh] items-center justify-center overflow-hidden p-6">
      {/* Soft background glow */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-200/40 blur-3xl" />
      </div>

      <Card className="relative w-full max-w-md rounded-3xl border border-slate-200/70 bg-white text-center shadow-xl shadow-emerald-900/5 sm:!p-10">
        <p className="bg-gradient-to-br from-emerald-500 to-teal-700 bg-clip-text text-7xl font-extrabold tracking-tight text-transparent">404</p>
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">Page not found</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">The admin page you requested does not exist.</p>
        <Link
          to="/dashboard"
          className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30"
        >
          <Home size={16} /> Go to dashboard
        </Link>
      </Card>
    </div>
  )
}