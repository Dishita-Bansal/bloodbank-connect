import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errMsg } from '../api'

const badge = {
  pending: "bg-yellow-100 text-yellow-700",
  accepted: "bg-green-100 text-green-700",
  fulfilled: "bg-blue-100 text-blue-700",
  rejected: "bg-gray-100 text-gray-500",
}

export default function MyRequests() {
  const [bankReqs, setBankReqs] = useState([])
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const load = async () => {
      try {
        const [r, c] = await Promise.all([api.get("/requests/mine"), api.get("/contacts/sent")])
        setBankReqs(r.data)
        setContacts(c.data)
      } catch (e) { setError(errMsg(e)) }
      setLoading(false)
    }
    load()
    const t = setInterval(load, 15000)
    return () => clearInterval(t)
  }, [])

  if (loading) return <p className="text-center py-20 text-gray-400">Loading...</p>

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-extrabold">My Requests</h1>
      <p className="text-sm text-gray-500">Updates automatically every 15 seconds.</p>
      {error && <div className="mt-3 bg-red-50 text-red-600 text-sm rounded-xl px-4 py-2">{error}</div>}

      <div className="mt-6 grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-lg font-bold">🏥 Blood bank requests</h2>
          {bankReqs.length === 0 ? (
            <div className="text-center text-gray-400 py-10">
              <p className="text-sm">No requests yet.</p>
              <Link to="/search" className="text-red-600 text-sm font-semibold">Find blood →</Link>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {bankReqs.map((r) => (
                <div key={r._id} className="border border-gray-100 rounded-xl p-4">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <p className="font-semibold">{r.bank?.name || "Blood bank"}</p>
                      <p className="text-xs text-gray-500">
                        📍 {r.bank?.city} · Patient: {r.patient}
                      </p>
                    </div>
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${badge[r.status]}`}>{r.status}</span>
                  </div>
                  <p className="mt-2 text-sm">
                    <b className="text-red-600">{r.group} × {r.units}</b> · {r.urgency}
                  </p>
                  <p className="text-xs text-gray-400">{new Date(r.createdAt).toLocaleString()}</p>
                  {r.status === "accepted" && r.bank?.phone && (
                    <a href={`tel:${r.bank.phone}`}
                      className="mt-2 block text-center bg-green-50 text-green-700 rounded-lg py-2 text-sm font-semibold">
                      ✅ Accepted · 📞 Call {r.bank.phone}
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-lg font-bold">🧑‍🤝‍🧑 Donor contact requests</h2>
          {contacts.length === 0 ? (
            <div className="text-center text-gray-400 py-10">
              <p className="text-sm">No requests yet.</p>
              <Link to="/donors" className="text-red-600 text-sm font-semibold">Find donors →</Link>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {contacts.map((c) => (
                <div key={c.id} className="border border-gray-100 rounded-xl p-4">
                  <div className="flex justify-between items-start">
                    <p className="font-semibold">{c.donorName}</p>
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${badge[c.status]}`}>{c.status}</span>
                  </div>
                  <p className="text-xs text-gray-400">{new Date(c.createdAt).toLocaleString()}</p>
                  {c.status === "accepted" && c.donorPhone && (
                    <a href={`tel:${c.donorPhone}`}
                      className="mt-2 block text-center bg-green-50 text-green-700 rounded-lg py-2 text-sm font-semibold">
                      ✅ Accepted · 📞 {c.donorPhone}
                    </a>
                  )}
                  {c.status === "pending" && <p className="mt-2 text-xs text-gray-500">Phone number appears once the donor accepts.</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}