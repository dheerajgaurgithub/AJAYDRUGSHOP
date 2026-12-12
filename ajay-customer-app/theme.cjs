const fs = require('fs')
const path = require('path')

const root = path.join(__dirname, 'src')
const files = []
const walk = (d) => {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name)
    if (e.isDirectory()) walk(p)
    else if (/\.(jsx?|css)$/.test(e.name)) files.push(p)
  }
}
walk(root)

// Ordered literal replacements (longest/most specific first)
const reps = [
  ['bg-brand-50/60', 'bg-brand-500/10'],
  ['bg-brand-50', 'bg-brand-500/15'],
  ['bg-brand-100', 'bg-brand-500/15'],
  ['text-brand-800', 'text-brand-300'],
  ['text-brand-700', 'text-brand-300'],
  ['text-brand-600', 'text-brand-400'],
  ['bg-amber-100', 'bg-amber-500/15'],
  ['bg-amber-50', 'bg-amber-500/10'],
  ['text-amber-800', 'text-amber-200'],
  ['text-amber-700', 'text-amber-300'],
  ['text-amber-600', 'text-amber-300'],
  ['bg-mint-100', 'bg-mint-500/15'],
  ['bg-mint-50', 'bg-mint-500/10'],
  ['text-mint-600', 'text-mint-300'],
  ['bg-blue-100', 'bg-brand-500/15'],
  ['text-blue-700', 'text-brand-300'],
  ['bg-indigo-100', 'bg-indigo-500/15'],
  ['text-indigo-700', 'text-indigo-300'],
  ['bg-violet-100', 'bg-violet-500/15'],
  ['text-violet-700', 'text-violet-300'],
  ['bg-orange-100', 'bg-orange-500/15'],
  ['text-orange-700', 'text-orange-300'],
  ['bg-red-100', 'bg-red-500/15'],
  ['text-red-700', 'text-red-300'],
  ['bg-red-50', 'bg-red-500/10'],
  ['text-red-600', 'text-red-400'],
  ['divide-slate-100', 'divide-white/10'],
  ['border-slate-100', 'border-white/10'],
  ['border-slate-200', 'border-white/15'],
  ['border-slate-300', 'border-white/20'],
  ['bg-slate-100', 'bg-white/10'],
  ['bg-slate-200', 'bg-white/15'],
  ['hover:bg-slate-50', 'hover:bg-white/5'],
  ['bg-sand-50/80', 'bg-white/5'],
  ['bg-sand-50', 'bg-ink-900'],
  ['border-sand-200/70', 'border-white/10'],
  ['border-sand-200', 'border-white/10'],
  ['from-sand-100 to-white', 'from-ink-800 to-ink-900'],
  ['from-brand-50 via-white to-sand-100', 'from-ink-900 via-ink-800 to-brand-950'],
  ['from-brand-50/60 to-white', 'from-brand-500/10 to-ink-900'],
  ['bg-brand-200/40', 'bg-brand-500/20'],
  ['bg-sand-300/50', 'bg-sand-300/10'],
  ['text-slate-900', 'text-sand-50'],
  ['text-slate-800', 'text-sand-100'],
  ['text-slate-700', 'text-sand-200'],
  ['text-slate-600', 'text-sand-300'],
  ['text-slate-500', 'text-sand-400'],
  ['text-slate-400', 'text-sand-500'],
  ['text-slate-300', 'text-sand-500'],
  ['text-slate-200', 'text-white/20'],
  ['placeholder:text-slate-400', 'placeholder:text-sand-500'],
]

let changed = 0
for (const p of files) {
  let t = fs.readFileSync(p, 'utf8')
  const orig = t
  for (const [a, b] of reps) t = t.split(a).join(b)
  // bg-white not followed by /
  t = t.replace(/bg-white(?!\/)/g, 'bg-ink-800')
  if (t !== orig) { fs.writeFileSync(p, t, 'utf8'); changed++ }
}
console.log('files changed:', changed)
