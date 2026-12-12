import { createContext, useContext, useEffect, useState } from 'react'
import { endpoints } from '../services/api'

const AuthContext = createContext(null)
const TOKEN_KEY = 'ajay_admin_token'
const USER_KEY = 'ajay_admin_user'

const readUser = () => {
  try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null') } catch { return null }
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => (localStorage.getItem(TOKEN_KEY) ? readUser() : null))
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)))

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) return
    endpoints.auth.me()
      .then((data) => {
        const next = data?.user || data
        localStorage.setItem(USER_KEY, JSON.stringify(next))
        setUser(next)
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY)
        localStorage.removeItem(USER_KEY)
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const persist = (token, userData) => {
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(userData))
    setUser(userData)
  }

  const clear = () => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setUser(null)
  }

  const login = async ({ email, password }) => {
    try {
      const data = await endpoints.auth.login({ email, password })
      persist(data.token, data.user)
      return { ok: true }
    } catch (error) {
      return { ok: false, error: error?.message || 'Invalid email or password.' }
    }
  }

  const logout = async () => {
    try { await endpoints.auth.logout() } catch { /* ignore */ }
    clear()
  }

  const updateProfile = async (patch) => {
    if (!user?.id) return
    try {
      const next = await endpoints.staff.update(user.id, patch)
      localStorage.setItem(USER_KEY, JSON.stringify(next))
      setUser(next)
    } catch {
      setUser((prev) => (prev ? { ...prev, ...patch } : prev))
    }
  }

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: Boolean(user), loading, login, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  )
}
