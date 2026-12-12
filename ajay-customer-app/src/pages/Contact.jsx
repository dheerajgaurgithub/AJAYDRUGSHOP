import { useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { MapPin, Phone, Mail, Send, CheckCircle, Navigation } from 'lucide-react'
import { isValidEmail, isValidMobile } from '../utils/helpers'
import { useCatalog } from '../context/CatalogContext'

/* Design tokens — Charcoal #1E293B · Sand #DBEAFE · Electric Blue #2F6BFF */
const heading = "font-['Manrope',sans-serif]"
const labelCls = 'mb-1 block text-sm font-medium text-[#1E293B]'
const fieldBase =
  'w-full border-0 border-b bg-transparent py-2.5 text-sm text-[#1E293B] placeholder-[#1E293B]/40 outline-none transition-colors focus:ring-0'
const fieldOk = 'border-[#1E293B]/25 focus:border-[#2F6BFF]'
const fieldBad = 'border-red-500 focus:border-red-500'
const errCls = 'mt-1.5 text-xs text-red-600'

export default function Contact() {
  const { business: BUSINESS, mapsDirectionsUrl: MAPS_DIRECTIONS_URL, mapsEmbedUrl: MAPS_EMBED_URL } = useCatalog()
  const [form, setForm] = useState({ name: '', mobile: '', email: '', subject: '', message: '' })
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = (e) => {
    e.preventDefault()
    const errs = {}
    if (!form.name.trim()) errs.name = 'Name is required'
    if (!isValidMobile(form.mobile)) errs.mobile = 'Enter a valid 10-digit mobile number'
    if (!isValidEmail(form.email)) errs.email = 'Enter a valid email address'
    if (!form.message.trim()) errs.message = 'Message is required'
    setErrors(errs)
    if (Object.keys(errs).length) return
    const subject = form.subject.trim() || 'Customer Enquiry'
    const body = `${form.message}\n\n— ${form.name}\nMobile: ${form.mobile}\nEmail: ${form.email}`
    window.location.href = `mailto:${BUSINESS.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    toast.success('Opening your email app...')
  }

  const info = [
    {
      icon: Phone,
      label: 'Call Us',
      value: BUSINESS.phoneDisplay,
      href: BUSINESS.phoneHref,
      cta: 'Call Now',
    },
    {
      icon: Mail,
      label: 'Email Us',
      value: BUSINESS.email,
      href: BUSINESS.emailHref,
      cta: 'Send Email',
    },
    {
      icon: MapPin,
      label: 'Visit Our Store',
      value: BUSINESS.addressOneLine,
      href: MAPS_DIRECTIONS_URL,
      cta: 'Get Directions',
      external: true,
    },
  ]

  return (
    <div className="bg-white font-['Inter',sans-serif] text-[#1E293B]/80">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Manrope:wght@600;700;800&display=swap');`}</style>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-12 text-center">
          <p className="text-sm font-semibold text-[#1E293B]/55">{BUSINESS.name}</p>
          <h1 className={`${heading} mt-2 text-3xl font-bold tracking-tight text-[#1E293B] sm:text-4xl`}>Contact Us</h1>
          <p className="mx-auto mt-3 max-w-xl text-[#1E293B]/60">
            {BUSINESS.tagline}. Visit our pharmacy or reach out — we're happy to help with your healthcare needs.
          </p>
        </motion.div>

        <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
          {/* Info + map */}
          <motion.div initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
            <div className="divide-y divide-[#1E293B]/15 border-y border-[#1E293B]/15">
              {info.map(({ icon: Icon, label, value, href, cta, external }) => (
                <div key={label} className="flex items-start gap-4 py-5">
                  <Icon size={22} className="mt-0.5 shrink-0 text-[#2F6BFF]" />
                  <div className="min-w-0 flex-1">
                    <p className={`${heading} text-sm font-bold text-[#1E293B]`}>{label}</p>
                    <p className="mt-1 break-words text-sm text-[#1E293B]/70">{value}</p>
                    <a
                      href={href}
                      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2F6BFF] hover:underline focus:outline-none focus-visible:underline"
                    >
                      {external && <Navigation size={12} />}
                      {cta}
                    </a>
                  </div>
                </div>
              ))}
            </div>

            {/* Embedded Google Map */}
            <div className="overflow-hidden rounded-2xl">
              <iframe
                title={`${BUSINESS.name} location`}
                src={MAPS_EMBED_URL}
                className="h-72 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </motion.div>

          {/* Form */}
          <motion.div initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} className="rounded-2xl bg-[#DBEAFE]/25 p-6 sm:p-8">
            {sent ? (
              <div className="flex h-full flex-col items-center justify-center py-14 text-center">
                <CheckCircle size={52} className="text-[#2F6BFF]" />
                <h2 className={`${heading} mt-4 text-xl font-bold text-[#1E293B]`}>Email Draft Opened</h2>
                <p className="mt-2 max-w-sm text-sm text-[#1E293B]/65">
                  Your email app should now open with your message. If it doesn't, email us directly at {BUSINESS.email}.
                </p>
                <button
                  onClick={() => { setSent(false); setForm({ name: '', mobile: '', email: '', subject: '', message: '' }) }}
                  className={`${heading} mt-6 rounded-full border border-[#1E293B]/30 px-6 py-2.5 text-xs font-bold text-[#1E293B] transition hover:border-[#2F6BFF] hover:text-[#2F6BFF] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#2F6BFF]/30`}
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <>
                <h2 className={`${heading} text-xl font-bold text-[#1E293B]`}>Send us a Message</h2>
                <p className="mt-1 text-sm text-[#1E293B]/60">Fill in the form and we'll get back to you shortly.</p>
                <form onSubmit={submit} className="mt-6 grid gap-x-6 gap-y-5 sm:grid-cols-2" noValidate>
                  <div>
                    <label className={labelCls}>Full Name <span className="text-red-500">*</span></label>
                    <input value={form.name} onChange={set('name')} className={`${fieldBase} ${errors.name ? fieldBad : fieldOk}`} />
                    {errors.name && <p className={errCls}>{errors.name}</p>}
                  </div>
                  <div>
                    <label className={labelCls}>Mobile Number <span className="text-red-500">*</span></label>
                    <input value={form.mobile} onChange={set('mobile')} maxLength={10} className={`${fieldBase} ${errors.mobile ? fieldBad : fieldOk}`} />
                    {errors.mobile && <p className={errCls}>{errors.mobile}</p>}
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Email <span className="text-red-500">*</span></label>
                    <input type="email" value={form.email} onChange={set('email')} className={`${fieldBase} ${errors.email ? fieldBad : fieldOk}`} />
                    {errors.email && <p className={errCls}>{errors.email}</p>}
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Subject</label>
                    <input value={form.subject} onChange={set('subject')} placeholder="How can we help?" className={`${fieldBase} ${fieldOk}`} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Message <span className="text-red-500">*</span></label>
                    <textarea
                      value={form.message}
                      onChange={set('message')}
                      rows={5}
                      placeholder="Write your message..."
                      className={`${fieldBase} resize-none ${errors.message ? fieldBad : fieldOk}`}
                    />
                    {errors.message && <p className={errCls}>{errors.message}</p>}
                  </div>
                  <button
                    type="submit"
                    className={`${heading} inline-flex items-center justify-center gap-2 rounded-full bg-[#2F6BFF] py-3.5 text-sm font-bold text-white transition hover:bg-[#1D4FE0] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#2F6BFF]/30 sm:col-span-2`}
                  >
                    <Send size={16} /> Send Message
                  </button>
                </form>
              </>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  )
}