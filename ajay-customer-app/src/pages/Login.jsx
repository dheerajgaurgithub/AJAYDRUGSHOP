import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Phone, Lock, Eye, EyeOff, Pill, ArrowLeft, ShieldCheck, Truck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/account'
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [showPwd, setShowPwd] = useState(false)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (!identifier.trim()) errs.identifier = 'Mobile number or email is required'
    if (!password) errs.password = 'Password is required'
    setErrors(errs)
    if (Object.keys(errs).length) return

    setLoading(true)
    setErrors({})
    try {
      const result = await login(identifier.trim(), password)
      if (result === true) {
        navigate(from, { replace: true })
      } else {
        setErrors({ form: result || 'Invalid email or password' })
      }
    } finally {
      setLoading(false)
    }
  }

  const inputBase = 'w-full rounded-md border bg-white py-2.5 text-sm text-gray-900 placeholder-gray-400 outline-none focus:ring-1'
  const inputOk = 'border-gray-300 focus:border-green-700 focus:ring-green-700'
  const inputBad = 'border-red-400 focus:border-red-500 focus:ring-red-500'
  const inputIcon = 'pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400'

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-green-50 px-4 py-10 text-gray-900">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="grid w-full max-w-4xl overflow-hidden rounded-md border border-gray-200 bg-white md:grid-cols-2"
      >
        {/* Brand panel */}
        <div className="hidden flex-col justify-center border-r border-gray-200 bg-green-50 p-10 md:flex">
          <span className="flex h-11 w-11 items-center justify-center rounded-md bg-green-700 text-white">
            <Pill size={22} />
          </span>
          <h2 className="mt-6 text-3xl font-bold text-green-800">Ajay Drug Shop</h2>
          <p className="mt-3 max-w-xs text-gray-600">
            Genuine medicines and everyday health essentials, delivered to your door.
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
            <h1 className="text-2xl font-bold">Welcome back</h1>
            <p className="mt-1 text-sm text-gray-500">Log in to your Ajay Drug Shop account</p>
          </div>

          <form onSubmit={submit} className="space-y-4" noValidate>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Mobile number or email</label>
              <div className="relative">
                <span className={inputIcon}>
                  {identifier.includes('@') ? <Mail size={17} /> : <Phone size={17} />}
                </span>
                <input
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Enter mobile or email"
                  className={`${inputBase} pl-10 pr-3 ${errors.identifier ? inputBad : inputOk}`}
                />
              </div>
              {errors.identifier && <p className="mt-1.5 text-xs text-red-600">{errors.identifier}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Password</label>
              <div className="relative">
                <Lock size={17} className={inputIcon} />
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className={`${inputBase} pl-10 pr-12 ${errors.password ? inputBad : inputOk}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 hover:text-green-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
                  aria-label="Toggle password visibility"
                >
                  {showPwd ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && <p className="mt-1.5 text-xs text-red-600">{errors.password}</p>}
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex cursor-pointer items-center gap-2 text-gray-600">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-4 w-4 accent-green-700"
                />
                Remember me
              </label>
              <Link to="/forgot-password" className="font-medium text-green-700 hover:underline">
                Forgot password?
              </Link>
            </div>

            {errors.form && (
              <p className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{errors.form}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-green-700 py-2.5 text-sm font-medium text-white hover:bg-green-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <p className="mt-6 text-sm text-gray-500">
            New to Ajay Drug Shop?{' '}
            <Link to="/signup" className="font-medium text-green-700 hover:underline">Create an account</Link>
          </p>

          <Link to="/" className="mt-4 inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-green-700">
            <ArrowLeft size={13} /> Back to home
          </Link>
        </div>
      </motion.div>
    </div>
  )
}