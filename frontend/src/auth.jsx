import { createContext, useContext, useEffect, useState } from 'react'
import { api } from './api.js'

// Keeps "who is logged in" for the whole app, so any page can use useAuth().
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // When the page loads, ask the server if there is already a logged-in session.
  useEffect(() => {
    api.get('auth/me.php')
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  async function login(email, password) {
    const data = await api.post('auth/login.php', { email, password })
    setUser(data.user)
    return data.user
  }

  async function logout() {
    await api.post('auth/logout.php', {})
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}

// Where each role goes after logging in.
export function homePath(user) {
  return user.role === 'coordinator' ? '/coordinator/donors' : '/donor'
}
