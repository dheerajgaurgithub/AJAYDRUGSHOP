import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { HeartPulse, ShieldCheck, Truck, Award, Users, Pill } from 'lucide-react'

const values = [
  { icon: HeartPulse, title: 'Customer First', desc: 'Every decision we make starts with what is best for our customers\' health and convenience.' },
  { icon: ShieldCheck, title: 'Safety & Compliance', desc: 'Licensed pharmacy practices, verified products and secure prescription handling.' },
  { icon: Truck, title: 'Fast & Reliable', desc: 'Prompt dispatch and dependable delivery so you never run out of essentials.' },
  { icon: Award, title: 'Quality Assured', desc: 'Genuine medicines sourced only from authorized manufacturers and distributors.' },
]

/* Design tokens — Charcoal #1E293B · Sand #DBEAFE · Electric Blue #2F6BFF */
const heading = "font-['Manrope',sans-serif]"
const sectionTitle = `${heading} text-3xl font-bold tracking-tight text-[#1E293B] sm:text-4xl`

export default function About() {
  return (
    <div className="bg-white font-['Inter',sans-serif] text-[#1E293B]/80">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Manrope:wght@600;700;800&display=swap');`}</style>

      {/* Hero */}
      <section className="bg-[#DBEAFE]/30 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#1E293B]">
              <Pill size={16} className="text-[#2F6BFF]" /> About Us
            </span>
            <h1 className={`${heading} mt-5 text-4xl font-extrabold tracking-tight text-[#1E293B] sm:text-5xl lg:text-6xl`}>
              AJAY DRUG SHOP
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-[#1E293B]/70">
              Your Health, Our Priority — a modern online pharmacy committed to making healthcare accessible, affordable and convenient.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Story */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <h2 className={sectionTitle}>Our Story</h2>
            <div className="mt-5 space-y-4 leading-relaxed text-[#1E293B]/70">
              <p>
                AJAY DRUG SHOP began with a simple idea — genuine medicines and healthcare products should be
                easy to find, easy to trust, and delivered right to your doorstep.
              </p>
              <p>
                As a licensed online pharmacy, we are committed to a customer-first approach: transparent pricing,
                verified products, safe prescription handling, and support that is always within reach.
              </p>
              <p>
                Today, we serve thousands of families with a growing catalogue of medicines, vitamins,
                healthcare devices and personal care essentials.
              </p>
            </div>
            <div className="mt-8 grid grid-cols-3 divide-x divide-[#1E293B]/15 border-y border-[#1E293B]/15 py-5 text-center">
              {[
                { v: '10K+', l: 'Happy Customers' },
                { v: '500+', l: 'Products' },
                { v: '24/7', l: 'Support' },
              ].map((s) => (
                <div key={s.l} className="px-2">
                  <p className={`${heading} text-2xl font-extrabold text-[#2F6BFF]`}>{s.v}</p>
                  <p className="mt-1 text-xs text-[#1E293B]/60">{s.l}</p>
                </div>
              ))}
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="flex h-72 items-center justify-center rounded-3xl bg-[#DBEAFE]/40 sm:h-80"
          >
            <Pill size={72} className="text-[#2F6BFF]" />
          </motion.div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-[#DBEAFE]/20 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-12 text-center">
            <h2 className={sectionTitle}>What We Stand For</h2>
            <p className="mx-auto mt-3 max-w-xl text-[#1E293B]/60">Our commitment to safe, genuine and customer-friendly healthcare.</p>
          </motion.div>
          <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v, i) => {
              const Icon = v.icon
              return (
                <motion.div
                  key={v.title}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.07 }}
                  className="border-t border-[#1E293B]/20 pt-6"
                >
                  <Icon size={24} className="mb-4 text-[#2F6BFF]" />
                  <h3 className={`${heading} text-base font-bold text-[#1E293B]`}>{v.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#1E293B]/60">{v.desc}</p>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-col items-center rounded-3xl bg-[#DBEAFE]/50 px-8 py-14 text-center text-[#1E293B]"
        >
          <Users size={36} className="mb-4 text-[#2F6BFF]" />
          <h2 className={`${heading} text-3xl font-bold text-[#1E293B] sm:text-4xl`}>Experience the Difference</h2>
          <p className="mt-3 max-w-lg text-[#1E293B]/70">Join thousands of customers who trust Ajay Drug Shop for their healthcare needs.</p>
          <Link
            to="/signup"
            className={`${heading} mt-7 rounded-full bg-[#2F6BFF] px-8 py-3 text-sm font-bold text-white transition hover:bg-[#1D4FE0] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#2F6BFF]/40`}
          >
            Create Free Account
          </Link>
        </motion.div>
      </section>
    </div>
  )
}