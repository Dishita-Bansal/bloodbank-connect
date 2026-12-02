import { useEffect, useState, useCallback } from 'react'
import api, { errMsg } from '../api'

export default function SosAlerts() {
  const [list, setList] = useState([])
  const [error, setError] = useState("")

  const load = useCallback(async () => {
    try { setList((await api.get("/sos/incoming")).data) } catch (e) { console.error(errMsg(e)) }
  }, [])

  useEffect(() => {
    load()
    const t = setInterval(load, 10000)
    return () => clearInterval(t)
  }, [load])

  const respond = async (id, status) => {
    setError("")
    try { await api.patch(`/sos/${id}/respond`, { status }); load() }
    catch (e) { setError(errMsg(e)); load() }
  }

  const pending = list.filter((s) => s.myStatus === "pending" && s.sosStatus === "open")

  return (
    <div className={`mt-6 rounded-2xl shadow p-6 ${pending.length ? "bg-red-50 border-2 border-red-300" : "bg-white"}`}>
      <h2 className="text-lg font-bold">
        🚨 Emergency SOS alerts {pending.length > 0 && (
          <span className="ml-2 text-xs bg-red-600 text-white rounded-full px-2 py-0.5 animate-pulse">{pending.length} urgent</span>
        )}
      </h2>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

      {list.length === 0 ? (
        <p className="mt-3 text-sm text-gray-400">No SOS alerts for your blood group right now.</p>
      ) : (
        <div className="mt-4 grid md:grid-cols-2 gap-4">
          {list.map((s) => (
            <div key={s.id} className="bg-white border border-gray-100 rounded-xl p-4">
              <div className="flex justify-between">
                <p className="font-bold text-red-600">{s.group} × {s.units}</p>
                <span className="text-xs text-gray-400">{new Date(s.createdAt).toLocaleString()}</span>
              </div>
              <p className="text-sm">{s.patient} · 📍 {s.city}</p>
              {s.hospital && <p className="text-xs text-gray-500">🏥 {s.hospital}</p>}
              {s.message && <p className="mt-1 text-sm text-gray-600">"{s.message}"</p>}

              {s.myStatus === "pending" && s.sosStatus === "open" && (
                <div className="mt-3 flex gap-2">
                  <button onClick={() => respond(s.id, "accepted")}
                    className="flex-1 bg-green-600 text-white rounded-lg py-1.5 text-sm font-semibold hover:bg-green-700">I can donate</button>
                  <button onClick={() => respond(s.id, "declined")}
                    className="flex-1 border border-gray-200 rounded-lg py-1.5 text-sm hover:bg-gray-50">Can't</button>
                </div>
              )}
              {s.myStatus === "accepted" && s.phone && (
                <a href={`tel:${s.phone}`} className="mt-3 block text-center bg-green-50 text-green-700 rounded-lg py-2 text-sm font-semibold">
                  ✅ Accepted · 📞 Call {s.phone}
                </a>
              )}
              {s.myStatus === "declined" && <p className="mt-3 text-sm text-gray-400">✕ You declined</p>}
              {s.myStatus === "pending" && s.sosStatus !== "open" && <p className="mt-3 text-sm text-gray-400">This SOS is closed.</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}