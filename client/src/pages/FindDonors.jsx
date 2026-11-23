import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useDonors } from '../context/DonorContext'
import { groups } from '../data/mockBanks'

const field = "w-full border border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-400"

export default function FindDonors() {
  const { user } = useAuth()
  const { sent, searchDonors } = useDonors()
  const navigate = useNavigate()
  const [group, setGroup] = useState("")
  const [city, setCity] = useState("")
  const [donors, setDonors] = useState([])
  const [target, setTarget] = useState(null)

  useEffect(() => {
    const t = setTimeout(async () => setDonors(await searchDonors(group, city)), 300)
    return () => clearTimeout(t)
  }, [group, city])

  const results = donors.filter((d) => d.userId !== user?._id)
  const statusOf = (d) => sent.find((c) => c.donorId === d.id && c.status !== "rejected") ||
                          sent.find((c) => c.donorId === d.id)

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="bg-white rounded-2xl shadow p-5">
        <h1 className="text-xl font-bold">Find Donors</h1>
        <p className="text-sm text-gray-500">Only available and eligible donors are shown. Phone numbers stay private until a donor accepts your request.</p>

        <div className="mt-4 flex flex-wrap gap-2">
          {groups.map((g) => (
            <button key={g} onClick={() => setGroup(group === g ? "" : g)}
              className={`px-4 py-1.5 rounded-full text-sm font-bold border transition active:scale-95 ${
                group === g ? "bg-red-600 text-white border-red-600" : "border-gray-200 text-gray-600 hover:border-red-400"
              }`}>
              {g}
            </button>
          ))}
        </div>
        <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="📍 Search city..." className={`${field} mt-4`} />
      </div>

      <h2 className="mt-6 text-lg font-bold">
        {results.length} donor(s) found {group && <span className="text-red-600">· {group}</span>}
      </h2>

      <div className="mt-4 grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {results.map((d) => {
          const req = statusOf(d)
          return (
            <div key={d.id} className="bg-white rounded-2xl shadow hover:shadow-xl hover:-translate-y-1 transition p-5 animate-fade-up">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 font-extrabold flex items-center justify-center text-lg">
                  {d.bloodGroup}
                </div>
                <div>
                  <p className="font-bold">{d.name}</p>
                  <p className="text-sm text-gray-500">📍 {d.city}</p>
                </div>
              </div>
              <p className="mt-3 text-xs text-gray-400">
                🩸 {d.donations} donation(s) · <span className="text-green-600 font-semibold">● Available</span>
              </p>

              <div className="mt-4">
                {!req && (
                  <button onClick={() => (user ? setTarget(d) : navigate("/login"))}
                    className="w-full bg-red-600 text-white rounded-xl py-2 text-sm font-semibold hover:bg-red-700 active:scale-95 transition">
                    {user ? "Request Contact" : "Login to Contact"}
                  </button>
                )}
                {req?.status === "pending" && (
                  <div className="text-center bg-yellow-50 text-yellow-700 rounded-xl py-2 text-sm font-semibold">
                    ⏳ Request sent, waiting for reply
                  </div>
                )}
                {req?.status === "accepted" && (
                  <a href={`tel:${req.donorPhone}`}
                    className="block text-center bg-green-50 text-green-700 rounded-xl py-2 text-sm font-semibold">
                    ✅ Accepted · 📞 {req.donorPhone}
                  </a>
                )}
                {req?.status === "rejected" && (
                  <div className="text-center bg-gray-100 text-gray-500 rounded-xl py-2 text-sm">
                    Donor is unavailable right now
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {results.length === 0 && (
        <div className="text-center py-16 text-gray-500">
          <div className="text-5xl">😕</div>
          <p className="mt-3">No donors found. Try another city or blood group.</p>
        </div>
      )}

      {target && <ContactModal donor={target} onClose={() => setTarget(null)} />}
    </div>
  )
}

function ContactModal({ donor, onClose }) {
  const { user } = useAuth()
  const { sendContact } = useDonors()
  const [sent, setSent] = useState(false)
  const [error, setError] = useState("")
  const [form, setForm] = useState({ phone: user.phone || "", hospital: "", urgency: "Normal", message: "" })
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError("")
    const res = await sendContact({ donorId: donor.id, ...form })
    if (!res.ok) return setError(res.error)
    setSent(true)
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-md p-6 animate-fade-up" onClick={(e) => e.stopPropagation()}>
        {sent ? (
          <div className="text-center py-6">
            <div className="text-6xl">✅</div>
            <h3 className="mt-3 text-xl font-bold">Request Sent!</h3>
            <p className="text-gray-500 text-sm mt-1">
              {donor.name} will be notified. Their phone number appears here once they accept.
            </p>
            <button onClick={onClose} className="mt-5 bg-red-600 text-white px-6 py-2 rounded-xl">Close</button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-bold">Contact {donor.name}</h3>
                <p className="text-xs text-gray-500">Blood group {donor.bloodGroup} · {donor.city}</p>
              </div>
              <button type="button" onClick={onClose} className="text-gray-400 text-xl">✕</button>
            </div>
            {error && <div className="bg-red-50 text-red-600 text-sm rounded-xl px-4 py-2">{error}</div>}
            <input required placeholder="Your phone number" value={form.phone} onChange={set("phone")} className={field} />
            <input placeholder="Hospital name (optional)" value={form.hospital} onChange={set("hospital")} className={field} />
            <select value={form.urgency} onChange={set("urgency")} className={field}>
              <option>Normal</option>
              <option>Urgent (24 hrs)</option>
              <option>Critical (Now)</option>
            </select>
            <textarea rows="3" placeholder="Message (optional)" value={form.message} onChange={set("message")} className={field} />
            <button className="w-full bg-red-600 text-white py-3 rounded-xl font-semibold hover:bg-red-700 active:scale-95 transition">
              Send Request
            </button>
          </form>
        )}
      </div>
    </div>
  )
}