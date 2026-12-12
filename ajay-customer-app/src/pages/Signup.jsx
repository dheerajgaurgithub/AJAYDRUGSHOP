import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { User, Phone, Mail, Lock, Eye, EyeOff, Pill, ShieldCheck, Truck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { isValidEmail, isValidMobile, passwordStrength, strengthLabel } from '../utils/helpers'

const strengthColors = ['', 'bg-red-500', 'bg-amber-500', 'bg-green-500', 'bg-green-700']

const labelCls = 'mb-1.5 block text-sm font-medium text-gray-700'
const inputBase = 'w-full rounded-md border bg-white py-2.5 text-sm text-gray-900 placeholder-gray-400 outline-none focus:ring-1'
const inputOk = 'border-gray-300 focus:border-green-700 focus:ring-green-700'
const inputBad = 'border-red-400 focus:border-red-500 focus:ring-red-500'
const iconCls = 'pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400'
const errCls = 'mt-1.5 text-xs text-red-600'
const linkCls = 'font-medium text-green-700 hover:underline'

export default function Signup() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/account'
  const [form, setForm] = useState({
    name: '', mobile: '', email: '', password: '', confirm: '', terms: false,
  })
  const [showPwd, setShowPwd] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  const strength = passwordStrength(form.password)

  const submit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (!form.name.trim()) errs.name = 'Full name is required'
    if (!isValidMobile(form.mobile)) errs.mobile = 'Enter a valid 10-digit mobile number'
    if (!isValidEmail(form.email)) errs.email = 'Enter a valid email address'
    if (form.password.length < 8) errs.password = 'Password must be at least 8 characters'
    if (form.confirm !== form.password) errs.confirm = 'Passwords do not match'
    if (!form.terms) errs.terms = 'You must accept the terms and conditions'
    setErrors(errs)
    if (Object.keys(errs).length) return

    setLoading(true)
    try {
      if (await signup(form)) navigate(from, { replace: true })
    } finally {
      setLoading(false)
    }
  }

  const textInput = (k, label, Icon, placeholder, extra = {}) => (
    <div>
      <label className={labelCls}>{label}</label>
      <div className="relative">
        <Icon size={16} className={iconCls} />
        <input
          {...extra}
          value={form[k]}
          onChange={set(k)}
          placeholder={placeholder}
          className={`${inputBase} pl-10 pr-3 ${errors[k] ? inputBad : inputOk}`}
        />
      </div>
      {errors[k] && <p className={errCls}>{errors[k]}</p>}
    </div>
  )

  const pwdInput = (k, label, show, toggle, placeholder) => (
    <div>
      <label className={labelCls}>{label}</label>
      <div className="relative">
        <Lock size={16} className={iconCls} />
        <input
          type={show ? 'text' : 'password'}
          value={form[k]}
          onChange={set(k)}
          placeholder={placeholder}
          className={`${inputBase} pl-10 pr-12 ${errors[k] ? inputBad : inputOk}`}
        />
        <button
          type="button"
          onClick={toggle}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 hover:text-green-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
          aria-label="Toggle password visibility"
        >
          {show ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      {errors[k] && <p className={errCls}>{errors[k]}</p>}
    </div>
  )

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-green-50 px-4 py-10 text-gray-900">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="grid w-full max-w-4xl overflow-hidden rounded-md border border-gray-200 bg-white md:grid-cols-[0.8fr_1.2fr]"
      >
        {/* Brand panel */}
        <div className="hidden flex-col justify-center border-r border-gray-200 bg-green-50 p-10 md:flex">
          <span className="flex h-11 w-11 items-center justify-center rounded-md bg-green-700 text-white">
            <Pill size={22} />
          </span>
          <h2 className="mt-6 text-3xl font-bold text-green-800">Ajay Drug Shop</h2>
          <p className="mt-3 max-w-xs text-gray-600">
            Join for easy medicine ordering, genuine products and doorstep delivery.
          </p>
          <div className="mt-6 space-y-3 text-sm text-gray-700">
            <p className="flex items-center gap-2.5"><ShieldCheck size={18} className="text-green-700" /> 100% genuine products</p>
            <p className="flex items-center gap-2.5"><Truck size={18} className="text-green-700" /> Free delivery above ₹149</p>
          </div>
        </div>

        {/* Form panel */}
        <div className="flex flex-col justify-center px-6 py-10 sm:px-10">
          <div className="mb-6">
            <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-md bg-green-700 text-white md:hidden">
              <Pill size={20} />
            </span>
            <h1 className="text-2xl font-bold">Create Account</h1>
            <p className="mt-1 text-sm text-gray-500">Join Ajay Drug Shop for easy medicine ordering</p>
          </div>

          <form onSubmit={submit} className="space-y-4" noValidate>
            {textInput('name', 'Full Name', User, 'Enter your full name')}

            <div className="grid gap-4 sm:grid-cols-[100px_1fr]">
              <div>
                <label className={labelCls}>Country Code</label>
                <div className="rounded-md border border-gray-300 bg-green-50 px-3 py-2.5 text-sm font-medium text-gray-700">
                  🇮🇳 +91
                </div>
              </div>
              {textInput('mobile', 'Mobile Number', Phone, '10-digit mobile number', { maxLength: 10 })}
            </div>

            {textInput('email', 'Email Address', Mail, 'you@example.com', { type: 'email' })}
            {pwdInput('password', 'Password', showPwd, () => setShowPwd((v) => !v), 'Min. 8 characters')}
            {pwdInput('confirm', 'Confirm Password', showConfirm, () => setShowConfirm((v) => !v), 'Re-enter password')}

            {/* Strength indicator */}
            {form.password && (
              <div>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className={`h-1.5 flex-1 rounded-full ${i <= strength ? strengthColors[strength] : 'bg-gray-200'}`} />
                  ))}
                </div>
                <p className="mt-1.5 text-xs text-gray-500">
                  Password strength: <span className="font-semibold text-gray-900">{strengthLabel(strength)}</span>
                </p>
              </div>
            )}

            <div>
              <label className="flex cursor-pointer items-start gap-2.5 text-sm leading-6 text-gray-600">
                <input type="checkbox" checked={form.terms} onChange={set('terms')} className="mt-1 h-4 w-4 accent-green-700" />
                <span>
                  I agree to the{' '}
                  <Link to="/terms" className={linkCls}>Terms & Conditions</Link>,{' '}
                  <Link to="/privacy-policy" className={linkCls}>Privacy Policy</Link> and{' '}
                  <Link to="/prescription-policy" className={linkCls}>Prescription Policy</Link>.
                </span>
              </label>
              {errors.terms && <p className={errCls}>{errors.terms}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-green-700 py-2.5 text-sm font-medium text-white hover:bg-green-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-sm text-gray-500">
            Already have an account?{' '}
            <Link to="/login" className={linkCls}>Login</Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}