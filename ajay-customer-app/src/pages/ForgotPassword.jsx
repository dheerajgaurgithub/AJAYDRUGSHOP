import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Phone, ArrowLeft, CheckCircle } from 'lucide-react'
import { isValidEmail, isValidMobile } from '../utils/helpers'
import { authService } from '../services'

/* Design tokens — Charcoal #1E293B · Sand #DBEAFE · Electric Blue #2F6BFF */
const heading = "font-['Manrope',sans-serif]"

export default function ForgotPassword() {
  const [mode, setMode] = useState('mobile') // 'mobile' | 'email' | 'sent'
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    const valid = mode === 'mobile' ? isValidMobile(value) : isValidEmail(value)
    if (!valid) {
      setError(mode === 'mobile' ? 'Enter a valid 10-digit mobile number' : 'Enter a valid email address')
      return
    }
    setError('')
    setLoading(true)
    try {
      await authService.forgotPassword(mode === 'mobile' ? { mobile: value } : { email: value })
      setMessage('If an account exists for that mobile or email, password reset instructions will be sent.')
      setMode('sent')
    } catch {
      setMessage('If an account exists for that mobile or email, password reset instructions will be sent.')
      setMode('sent')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-[#DBEAFE]/30 px-4 py-12 font-['Inter',sans-serif] text-[#1E293B]/80">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Manrope:wght@600;700;800&display=swap');`}</style>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        {mode === 'sent' ? (
          <div className="text-center">
            <CheckCircle size={52} className="mx-auto text-[#2F6BFF]" />
            <h1 className={`${heading} mt-5 text-2xl font-bold tracking-tight text-[#1E293B]`}>Request Received</h1>
            <p className="mt-3 text-sm leading-relaxed text-[#1E293B]/65">
              {message}
            </p>
            <Link
              to="/login"
              className={`${heading} mt-7 inline-flex items-center justify-center rounded-full bg-[#2F6BFF] px-8 py-3.5 text-sm font-bold text-white transition hover:bg-[#1D4FE0] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#2F6BFF]/30`}
            >
              Back to Login
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-8 text-center">
              <h1 className={`${heading} text-3xl font-bold tracking-tight text-[#1E293B]`}>Forgot Password?</h1>
              <p className="mt-2 text-sm text-[#1E293B]/60">Enter your registered mobile or email to reset your password</p>
            </div>

            <div className="mb-6 flex border-b border-[#1E293B]/15">
              {['mobile', 'email'].map((m) => (
                <button
                  key={m}
                  onClick={() => { setMode(m); setValue(''); setError('') }}
                  className={`${heading} -mb-px flex-1 border-b-2 py-2.5 text-sm font-bold transition focus:outline-none focus-visible:text-[#2F6BFF] ${
                    mode === m
                      ? 'border-[#2F6BFF] text-[#1E293B]'
                      : 'border-transparent text-[#1E293B]/50 hover:text-[#1E293B]'
                  }`}
                >
                  {m === 'mobile' ? 'Mobile' : 'Email'}
                </button>
              ))}
            </div>

            <form onSubmit={submit} className="space-y-5">
              <div className="relative">
                {mode === 'mobile'
                  ? <Phone size={16} className="absolute left-0 top-1/2 -translate-y-1/2 text-[#1E293B]/45" />
                  : <Mail size={16} className="absolute left-0 top-1/2 -translate-y-1/2 text-[#1E293B]/45" />}
                <input
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder={mode === 'mobile' ? '10-digit mobile number' : 'Registered email address'}
                  className={`w-full border-0 border-b bg-transparent py-3 pl-8 pr-2 text-sm text-[#1E293B] placeholder-[#1E293B]/40 outline-none transition-colors focus:ring-0 ${
                    error ? 'border-red-500 focus:border-red-500' : 'border-[#1E293B]/25 focus:border-[#2F6BFF]'
                  }`}
                />
              </div>
              {error && <p className="text-xs text-red-600">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className={`${heading} w-full rounded-full bg-[#2F6BFF] py-3.5 text-sm font-bold text-white transition hover:bg-[#1D4FE0] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#2F6BFF]/30 disabled:cursor-not-allowed disabled:opacity-60`}
              >
                {loading ? 'Sending...' : 'Send Reset Request'}
              </button>
            </form>

            <Link
              to="/login"
              className="mt-6 flex items-center justify-center gap-1.5 text-xs text-[#1E293B]/55 transition hover:text-[#2F6BFF]"
            >
              <ArrowLeft size={13} /> Back to login
            </Link>
          </>
        )}
      </motion.div>
    </div>
  )
}