import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem('medimatch_user')
    const token = localStorage.getItem('medimatch_token')
    if (stored && token) {
      try {
        setUser(JSON.parse(stored))
      } catch {
        localStorage.removeItem('medimatch_user')
        localStorage.removeItem('medimatch_token')
      }
    }
    setLoading(false)
  }, [])

  const login = (tokenData) => {
    localStorage.setItem('medimatch_token', tokenData.access_token)
    const userData = {
      id: tokenData.user_id,
      role: tokenData.role,
      name: tokenData.name,
      email: tokenData.email,
    }
    localStorage.setItem('medimatch_user', JSON.stringify(userData))
    setUser(userData)
  }

  const logout = () => {
    localStorage.removeItem('medimatch_token')
    localStorage.removeItem('medimatch_user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
