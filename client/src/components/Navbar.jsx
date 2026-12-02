import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate("/")
  }

  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition ${
      isActive ? "bg-red-50 text-red-600" : "text-gray-600 hover:text-red-600 hover:bg-red-50"
    }`

  const links = (
    <>
      <NavLink to="/" end className={linkClass}>Home</NavLink>
      <NavLink to="/search" className={linkClass}>Find Blood</NavLink>
      <NavLink to="/donors" className={linkClass}>Find Donors</NavLink>
      {!user && <NavLink to="/register?role=donor" className={linkClass}>Become a Donor</NavLink>}
      {user && <NavLink to="/dashboard" className={linkClass}>Dashboard</NavLink>}
      {user && <NavLink to="/sos" className={linkClass}>🚨 SOS</NavLink>}
      {user?.role === "user" && <NavLink to="/my-requests" className={linkClass}>My Requests</NavLink>}
    </>
  )

  return (
    <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b border-gray-100">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-xl font-extrabold text-gray-800">
          <span className="bg-red-600 text-white w-9 h-9 rounded-xl flex items-center justify-center">🩸</span>
          Blood<span className="text-red-600">Connect</span>
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {links}
          {user ? (
            <div className="ml-3 flex items-center gap-3">
              <span className="w-9 h-9 rounded-full bg-red-100 text-red-600 font-bold flex items-center justify-center">
                {user.name[0].toUpperCase()}
              </span>
              <button onClick={handleLogout} className="text-sm font-semibold text-gray-600 hover:text-red-600">Logout</button>
            </div>
          ) : (
            <Link to="/login" className="ml-3 bg-red-600 text-white px-5 py-2 rounded-full text-sm font-semibold hover:bg-red-700 shadow-lg shadow-red-200 transition">
              Login
            </Link>
          )}
        </div>

        <button onClick={() => setOpen(!open)} className="md:hidden text-2xl">{open ? "✕" : "☰"}</button>
      </div>

      {open && (
        <div className="md:hidden px-4 pb-4 flex flex-col gap-1" onClick={() => setOpen(false)}>
          {links}
          {user ? (
            <button onClick={handleLogout} className="text-left px-3 py-2 text-sm font-medium text-red-600">Logout</button>
          ) : (
            <Link to="/login" className="bg-red-600 text-white px-5 py-2 rounded-full text-sm font-semibold text-center mt-2">Login</Link>
          )}
        </div>
      )}
    </nav>
  )
}