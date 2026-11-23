import { createContext, useContext, useState } from 'react'
import api, { errMsg } from '../api'

const AuthContext = createContext(null)

const read = (key) => {
  try { return JSON.parse(localStorage.getItem(key)) } catch { return null }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => read("bc_user"))

  const saveSession = ({ token, user }) => {
    localStorage.setItem("bc_token", token)
    localStorage.setItem("bc_user", JSON.stringify(user))
    setUser(user)
    return user
  }

  const register = async (data) => {
    try {
      const res = await api.post("/auth/register", data)
      return { ok: true, user: saveSession(res.data) }
    } catch (e) {
      return { ok: false, error: errMsg(e) }
    }
  }

  const login = async (email, password) => {
    try {
      const res = await api.post("/auth/login", { email, password })
      return { ok: true, user: saveSession(res.data) }
    } catch (e) {
      return { ok: false, error: errMsg(e) }
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("bc_token")
    localStorage.removeItem("bc_user")
  }

  return (
    <AuthContext.Provider value={{ user, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)