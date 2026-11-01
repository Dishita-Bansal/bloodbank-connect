import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback }
  catch { return fallback }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => read("bc_user", null))

  const saveSession = (data) => {
    const { password, ...safe } = data
    setUser(safe)
    localStorage.setItem("bc_user", JSON.stringify(safe))
    return safe
  }

  const register = (data) => {
    const users = read("bc_users", [])
    if (users.some((u) => u.email === data.email)) {
      return { ok: false, error: "Is email se account pehle se bana hua hai." }
    }
    users.push(data)
    localStorage.setItem("bc_users", JSON.stringify(users))
    return { ok: true, user: saveSession(data) }
  }

  const login = (email, password) => {
    const found = read("bc_users", []).find(
      (u) => u.email === email && u.password === password
    )
    if (!found) return { ok: false, error: "Email ya password galat hai." }
    return { ok: true, user: saveSession(found) }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("bc_user")
  }

  return (
    <AuthContext.Provider value={{ user, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)