import { useEffect, useState } from 'react'
import { useStock, timeAgo } from '../context/StockContext'
import { groups } from '../data/mockBanks'

const urgencyColor = {
  Normal: "bg-gray-100 text-gray-600",
  "Urgent (24 hrs)": "bg-yellow-100 text-yellow-700",
  "Critical (Now)": "bg-red-100 text-red-600",
}

export default function BankDashboard() {
  const { myBank } = useStock()
  if (!myBank) return <p className="text-center py-20 text-gray-400">Loading...</p>
  return <Panel key={myBank.id} bank={myBank} />
}

function Panel({ bank }) {
  const { requests, saveStock, saveLocation, setRequestStatus } = useStock()
  const [draft, setDraft] = useState(bank.stock)
  const [saved, setSaved] = useState(false)
  const [saveErr, setSaveErr] = useState("")
  const [reqErr, setReqErr] = useState("")
  const [locating, setLocating] = useState(false)
  const [locMsg, setLocMsg] = useState("")
  const [latInput, setLatInput] = useState(bank.lat ?? "")
  const [lngInput, setLngInput] = useState(bank.lng ?? "")

  // when the server changes stock (for example after Accept), refresh the editor
  useEffect(() => { setDraft(bank.stock) }, [JSON.stringify(bank.stock)])

  const myRequests = requests
  const pending = myRequests.filter((r) => r.status === "pending").length
  const total = Object.values(draft).reduce((a, b) => a + b, 0)
  const lowGroups = groups.filter((g) => draft[g] < 5)
  const changed = JSON.stringify(draft) !== JSON.stringify(bank.stock)

  const change = (g, v) => setDraft({ ...draft, [g]: Math.max(0, Math.floor(Number(v)) || 0) })

  const save = async () => {
    setSaveErr("")
    const res = await saveStock(bank.id, draft)
    if (!res.ok) return setSaveErr(res.error)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  const act = async (id, status) => {
    setReqErr("")
    const res = await setRequestStatus(id, status)
    if (!res.ok) setReqErr(res.error)
  }

  const useMyLocation = () => {
    if (!navigator.geolocation) return setLocMsg("Your browser does not support location.")
    setLocating(true)
    setLocMsg("")
    navigator.geolocation.getCurrentPosition(
      async (p) => {
        const res = await saveLocation(bank.id, p.coords.latitude, p.coords.longitude)
        setLatInput(p.coords.latitude)
        setLngInput(p.coords.longitude)
        setLocMsg(res.ok ? "Location saved. Your pin on the map is now accurate." : res.error)
        setLocating(false)
      },
      () => {
        setLocMsg("Could not get your location. Please allow location access and try again.")
        setLocating(false)
      },
      { timeout: 10000, enableHighAccuracy: true }
    )
  }

  const saveManual = async () => {
    const lat = parseFloat(latInput)
    const lng = parseFloat(lngInput)
    if (Number.isNaN(lat) || Number.isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180)
      return setLocMsg("Please enter valid latitude (-90 to 90) and longitude (-180 to 180).")
    const res = await saveLocation(bank.id, lat, lng)
    setLocMsg(res.ok ? "Location saved. Your pin on the map is now accurate." : res.error)
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      {/* HEADER */}
      <div className="bg-gradient-to-r from-red-600 to-rose-600 text-white rounded-3xl p-8">
        <p className="text-red-100 text-sm">Blood Bank Dashboard</p>
        <h1 className="text-3xl font-extrabold mt-1">{bank.name} 🏥</h1>
        <p className="mt-2 text-red-100 text-sm">
          📍 {bank.city} · 📞 {bank.phone} · Last updated {timeAgo(bank)}
        </p>
      </div>

      {/* LOCATION */}
      <div className="mt-6 bg-white rounded-2xl shadow p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="font-bold">📍 Map Location</h2>
            <p className="text-sm text-gray-500">
              {bank.lat != null
                ? `Saved: ${bank.lat.toFixed(4)}, ${bank.lng.toFixed(4)}`
                : "Not set. Your pin is currently placed using your city only."}
            </p>
            {locMsg && <p className="text-xs text-blue-600 mt-1">{locMsg}</p>}
          </div>
          <button onClick={useMyLocation} disabled={locating}
            className="border border-blue-600 text-blue-600 px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-50 active:scale-95 transition disabled:opacity-50">
            {locating ? "Locating..." : bank.lat != null ? "Update with my location" : "Use my current location"}
          </button>
        </div>

        <div className="mt-4 border-t border-gray-100 pt-4">
          <p className="text-sm font-semibold text-gray-700">Or enter coordinates manually</p>
          <div className="mt-2 flex flex-col sm:flex-row gap-3">
            <input value={latInput} onChange={(e) => setLatInput(e.target.value)} placeholder="Latitude (e.g. 30.3398)"
              className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-400" />
            <input value={lngInput} onChange={(e) => setLngInput(e.target.value)} placeholder="Longitude (e.g. 76.3869)"
              className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-400" />
            <button onClick={saveManual}
              className="bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 active:scale-95 transition">
              Save
            </button>
          </div>
          <p className="mt-2 text-xs text-gray-400">
            Tip: open Google Maps, right-click your blood bank's location, and click the coordinates to copy them.
          </p>
        </div>
      </div>

      {/* STATS */}
      <div className="mt-6 grid grid-cols-3 gap-4">
        {[
          ["Total Units", total, "text-red-600"],
          ["Low / Empty Groups", lowGroups.length, "text-yellow-600"],
          ["Pending Requests", pending, "text-blue-600"],
        ].map(([l, v, c]) => (
          <div key={l} className="bg-white rounded-2xl shadow p-5 text-center">
            <div className={`text-3xl font-extrabold ${c}`}>{v}</div>
            <div className="text-xs text-gray-500 mt-1">{l}</div>
          </div>
        ))}
      </div>

      {lowGroups.length > 0 && (
        <div className="mt-5 bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-2xl px-5 py-3 text-sm">
          ⚠️ Low stock alert: <b>{lowGroups.join(", ")}</b> {lowGroups.length > 1 ? "have" : "has"} fewer than 5 units.
        </div>
      )}

      <div className="mt-8 grid lg:grid-cols-2 gap-6">
        {/* STOCK EDITOR */}
        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-lg font-bold">📦 Update Stock</h2>
          <p className="text-xs text-gray-400">Changes appear live on the Search page after you save.</p>

          <div className="mt-5 space-y-3">
            {groups.map((g) => (
              <div key={g} className="flex items-center gap-3">
                <span className="w-10 font-bold text-red-600">{g}</span>
                <button onClick={() => change(g, draft[g] - 1)}
                  className="w-9 h-9 rounded-lg border border-gray-200 text-lg hover:bg-red-50 active:scale-90 transition">−</button>
                <input type="number" min="0" value={draft[g]} onChange={(e) => change(g, e.target.value)}
                  className="w-20 text-center border border-gray-200 rounded-lg py-1.5 outline-none focus:ring-2 focus:ring-red-400" />
                <button onClick={() => change(g, draft[g] + 1)}
                  className="w-9 h-9 rounded-lg border border-gray-200 text-lg hover:bg-red-50 active:scale-90 transition">+</button>
                <span className={`text-xs font-semibold ${
                  draft[g] === 0 ? "text-gray-400" : draft[g] < 5 ? "text-yellow-600" : "text-green-600"
                }`}>
                  {draft[g] === 0 ? "Empty" : draft[g] < 5 ? "Low" : "Good"}
                </span>
              </div>
            ))}
          </div>

          {saveErr && <div className="mt-4 bg-red-50 text-red-600 text-sm rounded-xl px-4 py-2">{saveErr}</div>}

          <button onClick={save} disabled={!changed}
            className="mt-6 w-full bg-red-600 text-white py-3 rounded-xl font-semibold hover:bg-red-700 active:scale-95 transition disabled:bg-gray-300 disabled:cursor-not-allowed">
            {saved ? "✅ Saved!" : "Save Changes"}
          </button>
        </div>

        {/* REQUESTS */}
        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-lg font-bold">📥 Incoming Requests</h2>
          <p className="text-xs text-gray-400">Stock is reserved (deducted) when you accept a request.</p>

          {reqErr && <div className="mt-3 bg-red-50 text-red-600 text-sm rounded-xl px-4 py-2">{reqErr}</div>}

          {myRequests.length === 0 ? (
            <div className="text-center text-gray-400 py-12">
              <div className="text-4xl">📭</div>
              <p className="mt-2 text-sm">No requests yet.</p>
            </div>
          ) : (
            <div className="mt-4 space-y-3 max-h-[480px] overflow-y-auto pr-1">
              {myRequests.map((r) => (
                <div key={r.id} className="border border-gray-100 rounded-xl p-4">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <p className="font-semibold">{r.patient}</p>
                      <p className="text-xs text-gray-500">📞 {r.countryCode || "+91"} {r.phone}</p>
                    </div>
                    <span className="bg-red-50 text-red-600 font-bold px-3 py-1 rounded-full text-sm">
                      {r.group} × {r.units}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center gap-2 text-xs">
                    <span className={`px-2 py-0.5 rounded-full ${urgencyColor[r.urgency]}`}>{r.urgency}</span>
                    <span className="text-gray-400">· {new Date(r.createdAt).toLocaleString()}</span>
                  </div>

                  <div className="mt-3 flex gap-2">
                    {r.status === "pending" && (
                      <>
                        <button onClick={() => act(r.id, "accepted")}
                          className="flex-1 bg-green-600 text-white rounded-lg py-1.5 text-sm font-semibold hover:bg-green-700">
                          Accept (reserves stock)
                        </button>
                        <button onClick={() => act(r.id, "rejected")}
                          className="flex-1 border border-gray-200 rounded-lg py-1.5 text-sm hover:bg-gray-50">Reject</button>
                      </>
                    )}
                    {r.status === "accepted" && (
                      <button onClick={() => act(r.id, "fulfilled")}
                        className="flex-1 bg-red-600 text-white rounded-lg py-1.5 text-sm font-semibold hover:bg-red-700">
                        Mark Fulfilled
                      </button>
                    )}
                    {(r.status === "fulfilled" || r.status === "rejected") && (
                      <span className={`text-sm font-semibold ${r.status === "fulfilled" ? "text-green-600" : "text-gray-400"}`}>
                        {r.status === "fulfilled" ? "✅ Fulfilled" : "✕ Rejected"}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}