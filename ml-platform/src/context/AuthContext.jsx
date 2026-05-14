import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => localStorage.getItem('nf_token'))
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (token) {
      // In production: verify token with /api/auth/me
      const stored = localStorage.getItem('nf_user')
      if (stored) setUser(JSON.parse(stored))
    }
    setLoading(false)
  }, [token])

  const login = (userData, jwt) => {
    setUser(userData)
    setToken(jwt)
    localStorage.setItem('nf_token', jwt)
    localStorage.setItem('nf_user', JSON.stringify(userData))
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem('nf_token')
    localStorage.removeItem('nf_user')
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
