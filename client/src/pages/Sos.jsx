import { useEffect, useState, useCallback } from 'react'
import api, { errMsg } from '../api'
import { useAuth } from '../context/AuthContext'
import { groups } from '../data/mockBanks'

const field = "w-full border border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-400"

export default function Sos() {
  const { user } = useAuth()
  const [list, setList] = useState([])
  const [result, setResult] = useState(null)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    patient: "", phone: user.phone || "", group: "O+", units: 1,
    hospital: "", city: user.city || "", message: "",
  })
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const load = useCallback(async () => {
    try { setList((await api.get("/sos/mine")).data) } catch (e) { console.error(errMsg(e)) }
  }, [])

  useEffect(() => {
    load()
    const t = setInterval(load, 10000) // refresh every 10s
    return () => clearInterval(t)
  }, [load])

  const submit = async (e) => {
    e.preventDefault()
    setError(""); setResult(null); setLoading(true)
    try {
      const res = await api.post("/sos", { ...form, units: Number(form.units) })
      setResult(res.data)
      load()
    } catch (err) { setError(errMsg(err)) }
    setLoading(false)
  }

  const close = async (id, status) => {
    await api.patch(`/sos/${id}/close`, { status })
    load()
  }

  const hasOpen = list.some((s) => s.status === "open")

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="bg-gradient-to-r from-red-600 to-rose-600 text-white rounded-3xl p-8">
        <h1 className="text-3xl font-extrabold">🚨 Emergency SOS</h1>
        <p className="mt-2 text-red-100 text-sm">
          Matching donors in your city are alerted instantly. Phone numbers are shared only when a donor accepts.
        </p>
      </div>

      <div className="mt-6 grid lg:grid-cols-2 gap-6">
        <form onSubmit={submit} className="bg-white rounded-2xl shadow p-6 space-y-3">
          <h2 className="text-lg font-bold">Send an SOS</h2>
          {error && <div className="bg-red-50 text-red-600 text-sm rounded-xl px-4 py-2">{error}</div>}
          {result && (
            <div className="bg-green-50 text-green-800 text-sm rounded-xl px-4 py-3">
              ✅ SOS sent. <b>{result.donorsAlerted}</b> donor(s) alerted, <b>{result.banksWithStock}</b> blood bank(s) have stock in your city.
            </div>
          )}
          <input required placeholder="Patient name" value={form.patient} onChange={set("patient")} className={field} />
          <input required placeholder="Contact phone (10 digits)" value={form.phone} onChange={set("phone")} className={field} />
          <div className="flex gap-3">
            <select value={form.group} onChange={set("group")} className={field}>
              {groups.map((g) => <option key={g}>{g}</option>)}
            </select>
            <input type="number" min="1" value={form.units} onChange={set("units")} className="w-28 border border-gray-200 rounded-xl px-3 py-2.5" />
          </div>
          <input required placeholder="City" value={form.city} onChange={set("city")} className={field} />
          <input placeholder="Hospital name (optional)" value={form.hospital} onChange={set("hospital")} className={field} />
          <textarea rows="2" placeholder="Message (optional)" value={form.message} onChange={set("message")} className={field} />
          <button disabled={loading || hasOpen}
            className="w-full bg-red-600 text-white py-3 rounded-xl font-semibold hover:bg-red-700 active:scale-95 transition disabled:bg-gray-300 disabled:cursor-not-allowed">
            {loading ? "Sending..." : hasOpen ? "You have an active SOS" : "🚨 Send SOS"}
          </button>
        </form>

        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-lg font-bold">My SOS requests</h2>
          <p className="text-xs text-gray-400">Updates automatically every 10 seconds.</p>

          {list.length === 0 ? (
            <div className="text-center text-gray-400 py-12">
              <div className="text-4xl">📭</div>
              <p className="mt-2 text-sm">No SOS sent yet.</p>
            </div>
          ) : (
            <div className="mt-4 space-y-4 max-h-[560px] overflow-y-auto pr-1">
              {list.map((s) => (
                <div key={s.id} className="border border-gray-100 rounded-xl p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-bold text-red-600">{s.group} × {s.units}</p>
                      <p className="text-xs text-gray-500">📍 {s.city}{s.hospital && ` · 🏥 ${s.hospital}`}</p>
                      <p className="text-xs text-gray-400">{new Date(s.createdAt).toLocaleString()}</p>
                    </div>
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                      s.status === "open" ? "bg-red-100 text-red-600"
                      : s.status === "fulfilled" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
                    }`}>{s.status}</span>
                  </div>

                  <p className="mt-3 text-sm text-gray-600">
                    {s.alerted} donor(s) alerted · {s.accepted.length} accepted · {s.declined} declined
                  </p>

                  {s.accepted.map((d, i) => (
                    <a key={i} href={`tel:${d.phone}`}
                      className="mt-2 block text-center bg-green-50 text-green-700 rounded-lg py-2 text-sm font-semibold">
                      ✅ {d.name} accepted · 📞 {d.phone}
                    </a>
                  ))}

                  {s.banks.length > 0 && (
                    <div className="mt-3 text-xs text-gray-600">
                      <p className="font-semibold">Blood banks with {s.group} in stock:</p>
                      {s.banks.map((b) => (
                        <p key={b.bankId}>🏥 {b.name} · {b.units} units · <a className="text-blue-600" href={`tel:${b.phone}`}>{b.phone}</a></p>
                      ))}
                    </div>
                  )}

                  {s.status === "open" && (
                    <div className="mt-3 flex gap-2">
                      <button onClick={() => close(s.id, "fulfilled")}
                        className="flex-1 bg-green-600 text-white rounded-lg py-1.5 text-sm font-semibold">Blood arranged</button>
                      <button onClick={() => close(s.id, "cancelled")}
                        className="flex-1 border border-gray-200 rounded-lg py-1.5 text-sm">Cancel</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}