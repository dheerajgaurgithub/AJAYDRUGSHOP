import { useState } from 'react'
import { motion } from 'framer-motion'
import { KeyRound, Eye, EyeOff, Save } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const heading = "font-['Manrope',sans-serif]"

export default function ChangePassword() {
  const { changePassword } = useAuth()
  const [form, setForm] = useState({ current: '', next: '', confirm: '' })
  const [show, setShow] = useState({ current: false, next: false, confirm: false })
  const [errors, setErrors] = useState({})

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const field = (k, label) => (
    <div>
      <label className="mb-1 block text-sm font-medium text-[#1E293B]">{label}</label>
      <div className="relative">
        <KeyRound size={16} className="absolute left-0 top-1/2 -translate-y-1/2 text-[#1E293B]/45" />
        <input
          type={show[k] ? 'text' : 'password'}
          value={form[k]} onChange={set(k)} placeholder="••••••••"
          className={`w-full border-0 border-b bg-transparent py-2.5 pl-8 pr-9 text-sm text-[#1E293B] placeholder-[#1E293B]/40 outline-none transition-colors focus:ring-0 ${
            errors[k] ? 'border-red-500 focus:border-red-500' : 'border-[#1E293B]/25 focus:border-[#2F6BFF]'
          }`}
        />
        <button type="button" onClick={() => setShow((s) => ({ ...s, [k]: !s[k] }))} className="absolute right-0 top-1/2 -translate-y-1/2 text-[#1E293B]/45 transition hover:text-[#2F6BFF] focus:outline-none focus-visible:text-[#2F6BFF]" aria-label="Toggle visibility">
          {show[k] ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      {errors[k] && <p className="mt-1.5 text-xs text-red-600">{errors[k]}</p>}
    </div>
  )

  const submit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (!form.current) errs.current = 'Current password is required'
    if (form.next.length < 8) errs.next = 'New password must be at least 8 characters'
    if (form.confirm !== form.next) errs.confirm = 'Passwords do not match'
    setErrors(errs)
    if (!Object.keys(errs).length && await changePassword(form.current, form.next)) {
      setForm({ current: '', next: '', confirm: '' })
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="max-w-md rounded-2xl border border-[#1E293B]/10 bg-white p-6 shadow-sm">
      <h2 className={`${heading} mb-6 text-lg font-bold text-[#1E293B]`}>Change Password</h2>
      <form onSubmit={submit} className="space-y-5">
        {field('current', 'Current Password')}
        {field('next', 'New Password')}
        {field('confirm', 'Confirm New Password')}
        <button
          type="submit"
          className={`${heading} inline-flex items-center gap-2 rounded-full bg-[#2F6BFF] px-8 py-2.5 text-sm font-bold text-white transition hover:bg-[#1D4FE0] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#2F6BFF]/30`}
        >
          <Save size={16} /> Update Password
        </button>
      </form>
    </motion.div>
  )
}
