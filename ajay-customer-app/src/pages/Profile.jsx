import { useState } from 'react'
import { motion } from 'framer-motion'
import { User, Mail, Save } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { isValidEmail, isValidMobile } from '../utils/helpers'

const labelCls = 'mb-1.5 block text-sm font-medium text-gray-700'
const inputBase = 'w-full rounded-md border bg-white py-2.5 text-sm text-gray-900 placeholder-gray-400 outline-none focus:ring-1'
const inputOk = 'border-gray-300 focus:border-green-700 focus:ring-green-700'
const inputBad = 'border-red-400 focus:border-red-500 focus:ring-red-500'
const errCls = 'mt-1.5 text-xs text-red-600'

export default function Profile() {
  const { user, updateProfile } = useAuth()
  const [form, setForm] = useState({
    name: user?.name || '',
    mobile: user?.mobile || '',
    email: user?.email || '',
  })
  const [errors, setErrors] = useState({})

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (!form.name.trim()) errs.name = 'Name is required'
    if (!isValidMobile(form.mobile)) errs.mobile = 'Enter a valid 10-digit mobile number'
    if (!isValidEmail(form.email)) errs.email = 'Enter a valid email address'
    setErrors(errs)
    if (!Object.keys(errs).length) await updateProfile(form)
  }

  const field = (k, label, Icon, placeholder, type = 'text') => (
    <div>
      <label className={labelCls}>{label}</label>
      <div className="relative">
        <Icon size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type={type} value={form[k]} onChange={set(k)} placeholder={placeholder}
          className={`${inputBase} pl-10 pr-3 ${errors[k] ? inputBad : inputOk}`}
        />
      </div>
      {errors[k] && <p className={errCls}>{errors[k]}</p>}
    </div>
  )

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-md border border-gray-200 bg-white p-5 sm:p-6"
    >
      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-md bg-green-50 text-green-700">
          <User size={20} />
        </span>
        <h2 className="text-lg font-semibold text-gray-900">My Profile</h2>
      </div>

      <form onSubmit={submit} className="grid max-w-xl gap-4">
        {field('name', 'Full Name', User, 'Your full name')}
        <div>
          <label className={labelCls}>Mobile Number</label>
          <div className={`flex items-center gap-2 rounded-md border bg-white px-3 py-2 text-sm focus-within:ring-1 ${errors.mobile ? 'border-red-400 focus-within:border-red-500 focus-within:ring-red-500' : 'border-gray-300 focus-within:border-green-700 focus-within:ring-green-700'}`}>
            <span className="rounded bg-green-50 px-2 py-0.5 font-medium text-green-700">+91</span>
            <input value={form.mobile} onChange={set('mobile')} maxLength={10} className="w-full bg-transparent text-gray-900 outline-none" />
          </div>
          {errors.mobile && <p className={errCls}>{errors.mobile}</p>}
        </div>
        {field('email', 'Email Address', Mail, 'you@example.com', 'email')}
        <button
          type="submit"
          className="mt-1 inline-flex w-fit items-center gap-2 rounded-md bg-green-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-green-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2"
        >
          <Save size={16} /> Save Changes
        </button>
      </form>
    </motion.div>
  )
}