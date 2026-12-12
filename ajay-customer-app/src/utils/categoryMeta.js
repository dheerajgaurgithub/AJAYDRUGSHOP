import {
  Pill, HeartPulse, Baby, Sparkles, Activity, Stethoscope, Package,
} from 'lucide-react'

const META = [
  { match: ['medicine', 'tablet', 'capsule', 'pill', 'drug', 'pharma'], icon: Pill, color: 'from-brand-400 to-brand-200' },
  { match: ['vitamin', 'supplement', 'health', 'wellness'], icon: HeartPulse, color: 'from-rose-400 to-rose-200' },
  { match: ['baby', 'infant', 'mom'], icon: Baby, color: 'from-sky-400 to-sky-200' },
  { match: ['skin', 'hair', 'cosmetic', 'personal', 'care', 'beauty'], icon: Sparkles, color: 'from-fuchsia-400 to-fuchsia-200' },
  { match: ['device', 'equipment', 'monitor', 'bp', 'glucometer', 'thermometer'], icon: Activity, color: 'from-emerald-400 to-emerald-200' },
  { match: ['first', 'aid', 'bandage', 'wound', 'surgical'], icon: Stethoscope, color: 'from-amber-400 to-amber-200' },
]

const norm = (value) => String(value || '').toLowerCase()

export function getCategoryMeta(category) {
  const text = norm([category?.name, category?.slug, category?.id].filter(Boolean).join(' '))
  const found = META.find((item) => item.match.some((word) => text.includes(word)))
  return {
    icon: found?.icon || Package,
    color: found?.color || 'from-sand-500 to-sand-300',
  }
}
