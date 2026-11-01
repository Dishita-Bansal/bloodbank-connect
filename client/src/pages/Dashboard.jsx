import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import BankDashboard from './BankDashboard'

const content = {
  user: { title: "Patient Dashboard", items: [["🔍", "Find Blood", "/search"], ["📩", "My Requests", "#"], ["🚨", "Send SOS", "#"]] },
  donor: { title: "Donor Dashboard", items: [["📅", "Donation History", "#"], ["✅", "Eligibility Check", "#"], ["🏕️", "Nearby Camps", "#"]] },
  bank: { title: "Blood Bank Dashboard", items: [["📦", "Update Stock", "#"], ["📥", "Incoming Requests", "#"], ["📊", "Analytics", "#"]] },
}

export default function Dashboard() {
  const { user } = useAuth()
  if (user.role === "bank") return <BankDashboard />
  const c = content[user.role]

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="bg-gradient-to-r from-red-600 to-rose-600 text-white rounded-3xl p-8">
        <p className="text-red-100 text-sm">{c.title}</p>
        <h1 className="text-3xl font-extrabold mt-1">Namaste, {user.name}! 👋</h1>
        <p className="mt-2 text-red-100 text-sm">
          {user.city}
          {user.bloodGroup && ` · Blood group ${user.bloodGroup}`}
          {user.bankName && ` · ${user.bankName}`}
        </p>
      </div>

      <div className="mt-8 grid md:grid-cols-3 gap-5">
        {c.items.map(([icon, label, to]) => (
          <Link key={label} to={to}
            className="bg-white rounded-2xl p-6 shadow hover:shadow-xl hover:-translate-y-1 transition">
            <div className="text-4xl">{icon}</div>
            <h3 className="mt-3 font-bold">{label}</h3>
            <p className="text-xs text-gray-400 mt-1">Jald aa raha hai</p>
          </Link>
        ))}
      </div>
    </div>
  )
}