export default function PolicyLayout({ title, children }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 font-['Inter',sans-serif] text-[#1E293B]/80 sm:px-6">
      <h1 className="mb-8 font-['Manrope',sans-serif] text-3xl font-bold tracking-tight text-[#1E293B] sm:text-4xl">{title}</h1>
      <div className="space-y-6 rounded-2xl border border-[#1E293B]/10 bg-white p-7 text-sm leading-relaxed text-[#1E293B]/75 shadow-sm sm:p-9">
        {children}
      </div>
      <p className="mt-6 text-center text-xs text-[#1E293B]/50">
        Last updated: {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
      </p>
    </div>
  )
}

export function Section({ title, children }) {
  return (
    <section>
      <h2 className="mb-2 font-['Manrope',sans-serif] text-base font-bold text-[#1E293B]">{title}</h2>
      <div className="space-y-2">{children}</div>
    </section>
  )
}
