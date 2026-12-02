import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import BankDashboard from './BankDashboard'
import DonorDashboard from './DonorDashboard'

const items = [
  ["🔍", "Find Blood", "/search", "Check live stock at nearby blood banks"],
  ["🧑‍🤝‍🧑", "Find Donors", "/donors", "Request contact with available donors"],
  ["🚨", "Send SOS", "#", "Coming soon"],
  ["📩", "My Requests", "/my-requests", "Track your blood and donor requests"],
]

export default function Dashboard() {
  const { user } = useAuth()
  if (user.role === "bank") return <BankDashboard />
  if (user.role === "donor") return <DonorDashboard />

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="bg-gradient-to-r from-red-600 to-rose-600 text-white rounded-3xl p-8">
        <p className="text-red-100 text-sm">Patient Dashboard</p>
        <h1 className="text-3xl font-extrabold mt-1">Hello, {user.name}! 👋</h1>
        <p className="mt-2 text-red-100 text-sm">📍 {user.city}</p>
      </div>

      <div className="mt-8 grid md:grid-cols-3 gap-5">
        {items.map(([icon, label, to, desc]) => (
          <Link key={label} to={to}
            className="bg-white rounded-2xl p-6 shadow hover:shadow-xl hover:-translate-y-1 transition">
            <div className="text-4xl">{icon}</div>
            <h3 className="mt-3 font-bold">{label}</h3>
            <p className="text-xs text-gray-400 mt-1">{desc}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}