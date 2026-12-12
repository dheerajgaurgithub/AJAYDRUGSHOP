import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ShoppingBag, ShieldCheck, Truck, Clock, Headphones, ChevronDown,
  ArrowRight, BadgeCheck, Wallet, RotateCcw, Phone, Mail, MapPin, Navigation,
} from 'lucide-react'
import Hero3D from '../components/3d/Hero3D'
import ProductCard from '../components/products/ProductCard'
import { useCatalog } from '../context/CatalogContext'

const reveal = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { delay, duration: 0.4 },
})

const whyUs = [
  { icon: ShieldCheck, title: '100% Genuine', desc: 'All medicines sourced from licensed manufacturers and verified for authenticity.' },
  { icon: Truck, title: 'Fast Delivery', desc: 'Free delivery on orders above ₹149 with same-day dispatch in select areas.' },
  { icon: Wallet, title: 'Easy Payments', desc: 'Cash on Delivery, UPI and net banking options for your convenience.' },
  { icon: RotateCcw, title: 'Easy Returns', desc: 'Simple return and refund policy for damaged or incorrect products.' },
  { icon: Headphones, title: '24/7 Support', desc: 'Our care team is always ready to help with your healthcare needs.' },
  { icon: BadgeCheck, title: 'Licensed Pharmacy', desc: 'Registered pharmacy ensuring safe and compliant medicine delivery.' },
]

const steps = [
  { n: '01', title: 'Browse & Search', desc: 'Explore genuine medicines, healthcare products and devices.' },
  { n: '02', title: 'Upload Prescription', desc: 'Share your doctor\'s prescription securely for Rx medicines.' },
  { n: '03', title: 'Place Your Order', desc: 'Choose COD, UPI or NetBanking at checkout.' },
  { n: '04', title: 'Track Delivery', desc: 'Follow your order live from confirmation to doorstep.' },
]

const faqs = [
  { q: 'Do I need a prescription to buy medicines?', a: 'Some medicines are prescription-only. You can upload your prescription during checkout and our team will verify it before dispatch.' },
  { q: 'How long does delivery take?', a: 'Orders are typically delivered within 1–3 business days depending on your location. Orders above ₹149 enjoy free delivery.' },
  { q: 'Are the medicines genuine?', a: 'Yes. We source all products from authorized manufacturers and distributors. Every product batch is verified for authenticity.' },
  { q: 'What payment methods do you accept?', a: 'We support Cash on Delivery, UPI and NetBanking. Payment status is tracked with your order.' },
  { q: 'How do I track my order?', a: 'Log in to your account, go to My Orders, and open the order to see the live tracking timeline.' },
]

const wrap = 'mx-auto max-w-7xl px-4 sm:px-6'
const card = 'rounded-md border border-gray-200 bg-white'
const hover = 'hover:border-green-700'
const btn = 'inline-flex items-center justify-center gap-2 rounded-md border border-green-700 px-5 py-2.5 text-sm font-medium'
const btnPrimary = `${btn} bg-green-700 text-white hover:bg-green-800`
const btnOutline = `${btn} bg-white text-green-700 hover:bg-green-50`
const iconBox = 'mb-3 flex h-12 w-12 items-center justify-center rounded-md bg-green-50 text-green-700'

function Title({ label, title, sub }) {
  return (
    <motion.div {...reveal()} className="mb-10 text-center">
      <p className="text-sm font-medium text-green-700">{label}</p>
      <h2 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">{title}</h2>
      {sub && <p className="mx-auto mt-2 max-w-xl text-gray-500">{sub}</p>}
    </motion.div>
  )
}

export default function Home() {
  const { categories, activeProducts, business: BUSINESS, mapsDirectionsUrl: MAPS_DIRECTIONS_URL } = useCatalog()
  const [openFaq, setOpenFaq] = useState(0)
  const featured = activeProducts.filter((p) => p.featured).slice(0, 8)
  const bestSellers = activeProducts.filter((p) => p.bestseller).slice(0, 4)

  return (
    <div className="bg-white text-gray-600">
      {/* HERO */}
      <section className="bg-green-50">
        <div className={`${wrap} grid items-center gap-8 py-12 lg:grid-cols-2`}>
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
            <span className="inline-flex items-center gap-2 text-sm font-medium text-green-800">
              <BadgeCheck size={16} /> Licensed Online Pharmacy
            </span>
            <h1 className="mt-4 text-4xl font-bold leading-tight text-gray-900 sm:text-5xl">Your Health, Just a Click Away.</h1>
            <p className="mt-4 max-w-lg text-lg">Order genuine healthcare products and medicines conveniently from AJAY DRUG SHOP.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/shop" className={btnPrimary}><ShoppingBag size={18} /> Shop Medicines</Link>
              <Link to="/categories" className={btnOutline}>Explore Categories <ArrowRight size={17} /></Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm">
              {[[Truck, 'Free delivery above ₹149'], [ShieldCheck, '100% Genuine products'], [Clock, 'Same-day dispatch']].map(([Icon, text]) => (
                <span key={text} className="flex items-center gap-1.5"><Icon size={16} className="text-green-700" /> {text}</span>
              ))}
            </div>
          </motion.div>
          <div className="relative h-80 lg:h-[480px]">
            <Hero3D />
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className={`${wrap} py-16`}>
        <Title label="Browse by category" title="Shop Healthcare Essentials" sub="Everything your family needs, organized for quick discovery." />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((cat, i) => {
            const Icon = cat.icon
            return (
              <motion.div key={cat.id} {...reveal(i * 0.05)} className="h-full">
                <Link to={`/shop?category=${cat.id}`} className={`${card} ${hover} flex h-full flex-col items-center p-5 text-center`}>
                  <span className={iconBox}><Icon size={24} /></span>
                  <span className="text-sm font-semibold text-gray-900">{cat.name}</span>
                  <span className="mt-1 line-clamp-2 text-xs text-gray-500">{cat.description}</span>
                </Link>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* FEATURED AND BEST SELLERS */}
      <section className="bg-green-50 py-16">
        <div className={wrap}>
          <Title label="Handpicked for you" title="Featured Products" />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
          <div className="mt-8 text-center">
            <Link to="/shop" className={btnOutline}>View All <ArrowRight size={14} /></Link>
          </div>
        </div>
      </section>
      <section className={`${wrap} py-16`}>
        <Title label="Customer favorites" title="Best Sellers" />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {bestSellers.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
        </div>
      </section>

      {/* PROMO BANNERS */}
      <section className={`${wrap} grid gap-5 md:grid-cols-2`}>
        {[
          ['Free Delivery', 'Enjoy free delivery on orders above ₹149. Healthy choices delivered to your door.', 'Shop Now'],
          ['Genuine Medicines', 'All products are sourced from authorized distributors and verified before dispatch.', 'Grab Essentials'],
        ].map(([title, text, action], i) => (
          <motion.div key={title} {...reveal(i * 0.1)} className="rounded-md border border-green-200 bg-green-50 p-8">
            <h3 className="text-xl font-bold text-gray-900">{title}</h3>
            <p className="mt-2 max-w-sm text-sm leading-6">{text}</p>
            <Link to="/shop" className={`${btnPrimary} mt-6`}>{action} <ArrowRight size={15} /></Link>
          </motion.div>
        ))}
      </section>

      {/* WHY CHOOSE US */}
      <section className={`${wrap} py-16`}>
        <Title label="Why choose us" title="Healthcare You Can Trust" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {whyUs.map(({ icon: Icon, title, desc }, i) => (
            <motion.div key={title} {...reveal(i * 0.06)} className={`${card} p-6`}>
              <span className={iconBox}><Icon size={24} /></span>
              <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-500">{desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-green-50 py-16">
        <div className={wrap}>
          <Title label="Simple process" title="How It Works" />
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <motion.div key={s.n} {...reveal(i * 0.08)} className="text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-700 font-bold text-white">{s.n}</span>
                <h3 className="mt-4 font-semibold text-gray-900">{s.title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm text-gray-500">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <Title label="FAQs" title="Frequently Asked Questions" />
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <motion.div key={faq.q} {...reveal(i * 0.05)} className={`rounded-md border bg-white px-5 ${openFaq === i ? 'border-green-700' : 'border-gray-200'}`}>
              <button
                onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                className="flex w-full items-center justify-between gap-4 py-4 text-left focus:outline-none focus-visible:text-green-700"
              >
                <span className="text-sm font-semibold text-gray-900 sm:text-base">{faq.q}</span>
                <ChevronDown size={18} className={`shrink-0 text-green-700 transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === i && (
                <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="pb-4 text-sm text-gray-500">
                  {faq.a}
                </motion.p>
              )}
            </motion.div>
          ))}
        </div>
      </section>

      {/* CONTACT INFORMATION */}
      <section className="bg-green-50 py-16">
        <div className={wrap}>
          <Title label="Visit us" title="Contact Our Pharmacy" sub="Have questions about an order or need help finding a medicine? Reach out — our team is happy to assist." />
          <div className="grid gap-5 md:grid-cols-3">
            {[
              [Phone, 'Call Us', BUSINESS.phoneDisplay, BUSINESS.phoneHref, 'Tap to Call'],
              [Mail, 'Email Us', BUSINESS.email, BUSINESS.emailHref, 'Send Email'],
            ].map(([Icon, title, value, href, action], i) => (
              <motion.a key={title} href={href} {...reveal(i * 0.08)} className={`${card} ${hover} flex flex-col items-center p-6 text-center`}>
                <span className={iconBox}><Icon size={24} /></span>
                <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
                <p className="mt-1 break-all text-sm text-gray-500">{value}</p>
                <span className="mt-4 text-sm font-medium text-green-700">{action}</span>
              </motion.a>
            ))}
            <motion.div {...reveal(0.16)} className={`${card} flex flex-col items-center p-6 text-center`}>
              <span className={iconBox}><MapPin size={24} /></span>
              <h3 className="text-lg font-semibold text-gray-900">Visit Our Store</h3>
              <p className="mt-1 text-sm text-gray-500">{BUSINESS.addressOneLine}</p>
              <a href={MAPS_DIRECTIONS_URL} target="_blank" rel="noopener noreferrer" className={`${btnPrimary} mt-4`}>
                <Navigation size={13} /> Get Directions
              </a>
            </motion.div>
          </div>
          <div className="mt-8 text-center">
            <Link to="/contact" className={btnPrimary}>Contact Our Pharmacy <ArrowRight size={17} /></Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className={`${wrap} py-16 text-center`}>
        <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">Need Medicines Today?</h2>
        <p className="mx-auto mt-3 max-w-md">Browse our full catalogue and get genuine healthcare products delivered to your door.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/shop" className={btnPrimary}>Start Shopping</Link>
          <Link to="/signup" className={btnOutline}>Create Free Account</Link>
        </div>
      </section>
    </div>
  )
}