import { createContext, useContext, useEffect, useState } from 'react'
import { authService } from '../services'

const AuthContext = createContext(null)
const TOKEN_KEY = 'ads_token'

const readUser = () => {
  try { return JSON.parse(localStorage.getItem('ads_user') || 'null') } catch { return null }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser)
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)))

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) return
    authService.getProfile()
      .then((data) => setUser(data?.user || data || null))
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY)
        localStorage.removeItem('ads_user')
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const persist = (token, userData) => {
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem('ads_user', JSON.stringify(userData))
    setUser(userData)
  }

  const clear = () => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem('ads_user')
    setUser(null)
  }

  const signup = async ({ name, mobile, email, password }) => {
    try {
      const data = await authService.signup({ name, mobile, email, password })
      persist(data.token, data.user)
      return true
    } catch {
      return false
    }
  }

  const login = async (identifier, password) => {
    try {
      const data = await authService.login({ identifier, password })
      persist(data.token, data.user)
      return true
    } catch (err) {
      const msg = err?.message
      if (!msg || msg === 'Invalid credentials') return 'Invalid email or password'
      return msg
    }
  }

  const logout = async () => {
    try { await authService.logout() } catch { /* token may already be invalid */ }
    clear()
  }

  const updateProfile = async (data) => {
    try {
      const res = await authService.updateProfile(data)
      const next = res?.user || res
      if (next) {
        localStorage.setItem('ads_user', JSON.stringify(next))
        setUser(next)
      }
      return true
    } catch {
      return false
    }
  }

  const changePassword = async (current, next) => {
    try {
      await authService.changePassword({ currentPassword: current, newPassword: next })
      return true
    } catch {
      return false
    }
  }

  const value = { user, loading, signup, login, logout, updateProfile, changePassword }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
