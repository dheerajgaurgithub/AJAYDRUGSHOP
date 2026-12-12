import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate, Navigate } from 'react-router-dom'
import { Eye, EyeOff, Lock, Mail, Pill, ShieldCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import { LoginHero3D } from '../components/3d/MedicalScene'
import { Field, Input } from '../components/common/ui'

const schema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
  remember: z.boolean().optional(),
})

export default function Login() {
  const { login, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const remembered = localStorage.getItem('ajay_admin_remember_email') || ''

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: remembered, password: '', remember: Boolean(remembered) },
  })

  if (isAuthenticated) return <Navigate to="/dashboard" replace />

  const onSubmit = async (values) => {
    setLoading(true)
    const result = await login(values)
    setLoading(false)
    if (result.ok) {
      if (values.remember) localStorage.setItem('ajay_admin_remember_email', values.email)
      else localStorage.removeItem('ajay_admin_remember_email')
      toast.success('Welcome back to AJAY DRUG SHOP admin.')
      navigate('/dashboard')
    } else {
      toast.error(result.error || 'Login failed.')
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-emerald-50 via-white to-sky-50 p-4">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl shadow-emerald-900/10 ring-1 ring-slate-900/5 lg:grid-cols-2">
        {/* Brand panel */}
        <div className="relative hidden min-h-[600px] overflow-hidden bg-gradient-to-br from-emerald-700 via-emerald-800 to-teal-950 p-10 lg:block">
          <div className="absolute inset-0 opacity-80">
            <LoginHero3D />
          </div>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-teal-950/70 via-transparent to-transparent" />

          <div className="relative z-10 flex h-full flex-col justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-md">
                <Pill size={22} strokeWidth={2.5} />
              </div>
              <p className="text-lg font-extrabold tracking-wide text-white">AJAY DRUG SHOP</p>
            </div>

            <div>
              <ShieldCheck className="mb-3 text-emerald-200" size={28} />
              <h2 className="text-3xl font-extrabold leading-tight text-white">
                Run your pharmacy with confidence.
              </h2>
              <p className="mt-3 max-w-sm text-sm leading-6 text-emerald-100/90">
                Inventory, prescriptions, billing and reports, all in one place.
              </p>
            </div>
          </div>
        </div>

        {/* Form panel */}
        <div className="flex items-center justify-center px-6 py-10 sm:px-12">
          <div className="w-full max-w-sm">
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-md">
                <Pill size={22} />
              </div>
              <div>
                <p className="font-extrabold text-slate-900">AJAY DRUG SHOP</p>
                <p className="text-xs text-slate-500">Medical Store Management System</p>
              </div>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Welcome back</h1>
            <p className="mt-2 text-sm text-slate-500">Sign in to your admin account to continue.</p>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
              <Field label="Email address" error={errors.email?.message}>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    {...register('email')}
                    className="!rounded-xl !border-slate-200 !bg-slate-50 !pl-11 focus:!border-emerald-500 focus:!bg-white focus:!ring-4 focus:!ring-emerald-500/10"
                  />
                </div>
              </Field>

              <Field label="Password" error={errors.password?.message}>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    {...register('password')}
                    className="!rounded-xl !border-slate-200 !bg-slate-50 !pl-11 !pr-12 focus:!border-emerald-500 focus:!bg-white focus:!ring-4 focus:!ring-emerald-500/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </Field>

              <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-600">
                <input
                  type="checkbox"
                  {...register('remember')}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                Remember me
              </label>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? (
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                ) : (
                  <Lock size={16} />
                )}
                {loading ? 'Signing in...' : 'Login to Dashboard'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}