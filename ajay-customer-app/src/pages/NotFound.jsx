import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Pill, Home, Search } from 'lucide-react'

const heading = "font-['Manrope',sans-serif]"

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 py-20 text-center font-['Inter',sans-serif] text-[#1E293B]/80">
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#2F6BFF]/10 text-[#2F6BFF]">
          <Pill size={36} />
        </span>
        <p className={`${heading} mt-6 text-7xl font-bold text-gradient`}>404</p>
        <h1 className={`${heading} mt-2 text-2xl font-bold tracking-tight text-[#1E293B]`}>Page Not Found</h1>
        <p className="mt-2 max-w-sm text-sm text-[#1E293B]/60">
          The page you're looking for doesn't exist or may have been moved.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn-primary !px-6"><Home size={15} /> Go Home</Link>
          <Link to="/shop" className="btn-outline !px-6"><Search size={15} /> Browse Shop</Link>
        </div>
      </motion.div>
    </div>
  )
}
