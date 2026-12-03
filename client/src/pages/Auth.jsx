import { useState } from 'react'
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { groups } from '../data/mockBanks'
import PhoneInput from '../components/PhoneInput'

const roles = [
  { id: "user", icon: "🧑", title: "Patient", desc: "Find blood" },
  { id: "donor", icon: "💉", title: "Donor", desc: "Donate blood" },
  { id: "bank", icon: "🏥", title: "Blood Bank", desc: "Manage stock" },
]

const input = "w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-red-400"

export default function Auth() {
  const { login, register } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [params] = useSearchParams()

  const mode = pathname === "/register" ? "register" : "login"
  const [role, setRole] = useState(params.get("role") || "user")
  const [show, setShow] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: "", email: "", countryCode: "+91", phone: "", city: "", password: "",
    bloodGroup: "", bankName: "", license: "",
  })

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const switchMode = (m) => {
    setError("")
    navigate(`/${m}`)
  }

  const submit = async (e) => {
    e.preventDefault()
    setError("")
    const email = form.email.trim().toLowerCase()

    if (mode === "login") {
      setLoading(true)
      const res = await login(email, form.password)
      setLoading(false)
      if (!res.ok) return setError(res.error)
      return navigate("/dashboard")
    }

    if (form.password.length < 6) return setError("Password must be at least 6 characters.")
    if (!/^\d{10}$/.test(form.phone)) return setError("Phone number must be exactly 10 digits.")
    if (role === "donor" && !form.bloodGroup) return setError("Please select your blood group.")

    setLoading(true)
    const res = await register({ ...form, email, role })
    setLoading(false)
    if (!res.ok) return setError(res.error)
    navigate("/dashboard")
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-red-50 via-white to-rose-100 px-4 py-10">
      <form onSubmit={submit} className="max-w-xl mx-auto bg-white rounded-3xl shadow-xl shadow-red-100 p-8 animate-fade-up">
        <div className="text-center">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-red-600 text-white flex items-center justify-center text-2xl">🩸</div>
          <h1 className="mt-3 text-2xl font-extrabold">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h1>
        </div>

        <div className="mt-6 grid grid-cols-2 bg-gray-100 rounded-xl p-1">
          {[["login", "Login"], ["register", "Sign up"]].map(([m, label]) => (
            <button type="button" key={m} onClick={() => switchMode(m)}
              className={`py-2 rounded-lg text-sm font-semibold transition ${
                mode === m ? "bg-white text-red-600 shadow" : "text-gray-500"
              }`}>
              {label}
            </button>
          ))}
        </div>

        {error && <div className="mt-5 bg-red-50 text-red-600 text-sm rounded-xl px-4 py-2">{error}</div>}

        {mode === "register" && (
          <div className="mt-5 grid grid-cols-3 gap-3">
            {roles.map((r) => (
              <button type="button" key={r.id} onClick={() => setRole(r.id)}
                className={`rounded-2xl border p-3 text-center transition active:scale-95 ${
                  role === r.id ? "border-red-600 bg-red-50 shadow-lg shadow-red-100" : "border-gray-200 hover:border-red-300"
                }`}>
                <div className="text-3xl">{r.icon}</div>
                <div className="mt-1 text-sm font-bold">{r.title}</div>
                <div className="text-[11px] text-gray-500 leading-tight">{r.desc}</div>
              </button>
            ))}
          </div>
        )}

        <div className="mt-5 space-y-4">
          {mode === "register" && (
            <>
              <input required placeholder={role === "bank" ? "Contact person name" : "Full name"}
                     value={form.name} onChange={set("name")} className={input} />
              <PhoneInput
                code={form.countryCode}
                onCode={(c) => setForm({ ...form, countryCode: c })}
                value={form.phone}
                onChange={(v) => setForm({ ...form, phone: v })}
              />
              <input required placeholder="City" value={form.city} onChange={set("city")} className={input} />
            </>
          )}

          <input required type="email" placeholder="Email" value={form.email} onChange={set("email")} className={input} />

          <div className="relative">
            <input required type={show ? "text" : "password"} placeholder="Password"
                   value={form.password} onChange={set("password")} className={`${input} pr-16`} />
            <button type="button" onClick={() => setShow(!show)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400 hover:text-red-600">
              {show ? "Hide" : "Show"}
            </button>
          </div>

          {mode === "register" && role === "donor" && (
            <div>
              <p className="text-sm font-semibold text-gray-700 mb-2">Your blood group</p>
              <div className="grid grid-cols-4 gap-2">
                {groups.map((g) => (
                  <button type="button" key={g} onClick={() => setForm({ ...form, bloodGroup: g })}
                    className={`py-2 rounded-xl font-bold border transition active:scale-95 ${
                      form.bloodGroup === g ? "bg-red-600 text-white border-red-600" : "border-gray-200 hover:border-red-400"
                    }`}>
                    {g}
                  </button>
                ))}
              </div>
            </div>
          )}

          {mode === "register" && role === "bank" && (
            <div className="grid sm:grid-cols-2 gap-4">
              <input required placeholder="Blood bank name" value={form.bankName} onChange={set("bankName")} className={input} />
              <input required placeholder="License number" value={form.license} onChange={set("license")} className={input} />
            </div>
          )}
        </div>

        <button disabled={loading}
          className="mt-6 w-full bg-red-600 text-white py-3 rounded-xl font-semibold hover:bg-red-700 active:scale-95 transition disabled:opacity-60 disabled:cursor-not-allowed">
          {loading ? "Please wait..." : mode === "login" ? "Login" : "Create Account"}
        </button>
      </form>
    </div>
  )
}