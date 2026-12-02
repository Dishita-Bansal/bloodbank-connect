import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useDonors, getEligibility, COOLDOWN_DAYS } from '../context/DonorContext'
import SosAlerts from '../components/SosAlerts'

const urgencyColor = {
  Normal: "bg-gray-100 text-gray-600",
  "Urgent (24 hrs)": "bg-yellow-100 text-yellow-700",
  "Critical (Now)": "bg-red-100 text-red-600",
}

const fmt = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
const today = () => new Date().toISOString().slice(0, 10)
const input = "border border-gray-200 rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-red-400"

export default function DonorDashboard() {
  const { me } = useDonors()
  if (!me) return <p className="text-center py-20 text-gray-400">Loading...</p>
  return <Panel donor={me} />
}

function Panel({ donor }) {
  const { user } = useAuth()
  const { incoming, toggleAvailable, addDonation, setContactStatus } = useDonors()
  const [form, setForm] = useState({ date: today(), bank: "", units: 1 })
  const [error, setError] = useState("")

  const history = donor.history || []
  const elig = getEligibility(history)
  const progress = elig.last ? Math.min(100, ((COOLDOWN_DAYS - elig.daysLeft) / COOLDOWN_DAYS) * 100) : 100
  const pending = incoming.filter((c) => c.status === "pending").length

  const submit = async (e) => {
    e.preventDefault()
    setError("")
    const res = await addDonation({ ...form, units: Number(form.units) })
    if (!res.ok) return setError(res.error)
    setForm({ date: today(), bank: "", units: 1 })
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      {/* HEADER */}
      <div className="bg-gradient-to-r from-red-600 to-rose-600 text-white rounded-3xl p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-red-100 text-sm">Donor Dashboard</p>
          <h1 className="text-3xl font-extrabold mt-1">Hello, {user.name}! 👋</h1>
          <p className="mt-2 text-red-100 text-sm">📍 {user.city} · Blood group {user.bloodGroup}</p>
        </div>
        <button onClick={toggleAvailable}
          className={`flex items-center gap-3 rounded-full px-5 py-2.5 font-semibold transition active:scale-95 ${
            donor.available ? "bg-white text-green-600" : "bg-red-800/50 text-red-100"
          }`}>
          <span className={`w-3 h-3 rounded-full ${donor.available ? "bg-green-500 animate-pulse" : "bg-red-300"}`} />
          {donor.available ? "Available for emergencies" : "Not available"}
        </button>
      </div>

      {/* SOS ALERTS */}
      <SosAlerts />

      <div className="mt-6 grid lg:grid-cols-2 gap-6">
        {/* ELIGIBILITY */}
        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-lg font-bold">✅ Eligibility Check</h2>
          <div className={`mt-4 rounded-xl p-4 ${elig.eligible ? "bg-green-50 text-green-800" : "bg-yellow-50 text-yellow-800"}`}>
            {elig.eligible ? (
              <p className="font-semibold">You are eligible to donate blood today. 🎉</p>
            ) : (
              <>
                <p className="font-semibold">You can donate again in {elig.daysLeft} day(s).</p>
                <p className="text-sm mt-1">Next eligible date: {fmt(elig.next)}</p>
              </>
            )}
          </div>

          <div className="mt-5">
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>{elig.last ? `Last donation: ${fmt(elig.last)}` : "No donations recorded yet"}</span>
              <span>{COOLDOWN_DAYS}-day gap</span>
            </div>
            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
              <div className={`h-full rounded-full transition-all duration-700 ${elig.eligible ? "bg-green-500" : "bg-yellow-400"}`}
                style={{ width: `${progress}%` }} />
            </div>
          </div>

          {!elig.eligible && donor.available && (
            <p className="mt-4 text-xs text-gray-500">
              Note: you are hidden from Find Donors until you are eligible again.
            </p>
          )}

          <form onSubmit={submit} className="mt-6 border-t border-gray-100 pt-5 space-y-3">
            <h3 className="font-semibold">Add a donation</h3>
            {error && <div className="bg-red-50 text-red-600 text-sm rounded-xl px-4 py-2">{error}</div>}
            <div className="grid grid-cols-2 gap-3">
              <input type="date" required max={today()} value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })} className={input} />
              <input type="number" min="1" max="2" required value={form.units}
                onChange={(e) => setForm({ ...form, units: e.target.value })} className={input} />
            </div>
            <input required placeholder="Blood bank / camp name" value={form.bank}
              onChange={(e) => setForm({ ...form, bank: e.target.value })} className={`${input} w-full`} />
            <button className="w-full bg-red-600 text-white py-2.5 rounded-xl font-semibold hover:bg-red-700 active:scale-95 transition">
              Save Donation
            </button>
          </form>
        </div>

        {/* CONTACT REQUESTS */}
        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-lg font-bold">📩 Contact Requests {pending > 0 && (
            <span className="ml-2 text-xs bg-red-600 text-white rounded-full px-2 py-0.5">{pending} new</span>
          )}</h2>
          <p className="text-xs text-gray-400">Your phone number is shared only after you accept.</p>

          {incoming.length === 0 ? (
            <div className="text-center text-gray-400 py-12">
              <div className="text-4xl">📭</div>
              <p className="mt-2 text-sm">No requests yet.</p>
            </div>
          ) : (
            <div className="mt-4 space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {incoming.map((c) => (
                <div key={c._id} className="border border-gray-100 rounded-xl p-4">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <p className="font-semibold">{c.from?.name || "Patient"}</p>
                      {c.hospital && <p className="text-xs text-gray-500">🏥 {c.hospital}</p>}
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${urgencyColor[c.urgency]}`}>{c.urgency}</span>
                  </div>
                  {c.message && <p className="mt-2 text-sm text-gray-600">"{c.message}"</p>}
                  <p className="mt-1 text-xs text-gray-400">{new Date(c.createdAt).toLocaleString()}</p>

                  {c.status === "pending" && (
                    <div className="mt-3 flex gap-2">
                      <button onClick={() => setContactStatus(c._id, "accepted")}
                        className="flex-1 bg-green-600 text-white rounded-lg py-1.5 text-sm font-semibold hover:bg-green-700">Accept</button>
                      <button onClick={() => setContactStatus(c._id, "rejected")}
                        className="flex-1 border border-gray-200 rounded-lg py-1.5 text-sm hover:bg-gray-50">Decline</button>
                    </div>
                  )}
                  {c.status === "accepted" && (
                    <a href={`tel:${c.fromPhone}`}
                      className="mt-3 block text-center bg-green-50 text-green-700 rounded-lg py-2 text-sm font-semibold">
                      ✅ Accepted · 📞 Call {c.fromPhone}
                    </a>
                  )}
                  {c.status === "rejected" && <p className="mt-3 text-sm text-gray-400">✕ Declined</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* HISTORY */}
      <div className="mt-6 bg-white rounded-2xl shadow p-6">
        <h2 className="text-lg font-bold">📅 Donation History</h2>
        {history.length === 0 ? (
          <p className="mt-3 text-sm text-gray-400">No donations recorded yet. Add your first one above.</p>
        ) : (
          <div className="mt-4 divide-y divide-gray-100">
            {history.map((h) => (
              <div key={h._id} className="py-3 flex items-center justify-between">
                <div>
                  <p className="font-medium">{h.bank}</p>
                  <p className="text-xs text-gray-400">{fmt(h.date)}</p>
                </div>
                <span className="bg-red-50 text-red-600 font-bold px-3 py-1 rounded-full text-sm">
                  {h.units} unit{h.units > 1 ? "s" : ""}
                </span>
              </div>
            ))}
          </div>
        )}
        <p className="mt-4 text-xs text-gray-400">
          Total donations: <b>{history.length}</b> · Lives potentially saved: <b>{history.reduce((a, h) => a + h.units, 0) * 3}</b>
        </p>
      </div>
    </div>
  )
}