import { motion } from 'framer-motion'
import { TrendingDown, TrendingUp } from 'lucide-react'

export default function StatCard({ title, value, subtitle, icon: Icon, tone = 'sky', trend }) {
  const tones = {
    sky: 'from-sky-500/15 to-cyan-400/10 text-sky-600',
    emerald: 'from-emerald-500/15 to-green-400/10 text-emerald-600',
    amber: 'from-amber-500/15 to-orange-400/10 text-amber-600',
    red: 'from-red-500/15 to-rose-400/10 text-red-600',
    violet: 'from-violet-500/15 to-purple-400/10 text-violet-600',
  }
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass card-hover rounded-3xl p-5"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-400">{title}</p>
          <h3 className="mt-2 text-2xl font-black text-slate-900 md:text-[1.7rem]">{value}</h3>
          {subtitle && <p className="mt-1 text-xs font-semibold text-slate-500">{subtitle}</p>}
        </div>
        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${tones[tone] || tones.sky}`}>
          <Icon size={22} />
        </div>
      </div>
      {trend !== undefined && (
        <div className={`mt-4 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-black ${trend >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
          {trend >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
          {Math.abs(trend)}%
        </div>
      )}
    </motion.div>
  )
}
