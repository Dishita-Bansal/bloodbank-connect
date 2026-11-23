import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { groups } from '../data/mockBanks'
import { getCoords, distanceKm } from '../data/cities'
import { useStock } from '../context/StockContext'
import BankCard from '../components/BankCard'
import BankMap from '../components/BankMap'

const radii = [5, 10, 25, 50, 0] // 0 = any distance

export default function Search() {
  const { banks } = useStock()
  const [params] = useSearchParams()
  const [group, setGroup] = useState(params.get("group") || "")
  const [city, setCity] = useState(params.get("city") || "")
  const [onlyAvailable, setOnlyAvailable] = useState(true)
  const [view, setView] = useState("list")
  const [pos, setPos] = useState(null)
  const [radius, setRadius] = useState(0)
  const [locating, setLocating] = useState(false)
  const [geoError, setGeoError] = useState("")

  const locate = () => {
    if (!navigator.geolocation) return setGeoError("Your browser does not support location.")
    setLocating(true)
    setGeoError("")
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setPos([p.coords.latitude, p.coords.longitude])
        setLocating(false)
      },
      () => {
        setGeoError("Could not get your location. Please allow location access and try again.")
        setLocating(false)
      },
      { timeout: 10000 }
    )
  }

  const results = banks
    .map((b) => {
      const coords = getCoords(b)
      return { ...b, coords, distance: pos && coords ? distanceKm(pos, coords) : null }
    })
    .filter((b) => !city || b.city.toLowerCase().includes(city.toLowerCase()))
    .filter((b) => !group || !onlyAvailable || b.stock[group] > 0)
    .filter((b) => !pos || !radius || (b.distance !== null && b.distance <= radius))
    .sort((a, b) =>
      pos
        ? (a.distance ?? Infinity) - (b.distance ?? Infinity)
        : group ? b.stock[group] - a.stock[group] : 0
    )

  const mappable = results.filter((b) => b.coords)

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* FILTER BAR */}
      <div className="bg-white rounded-2xl shadow p-5">
        <div className="flex flex-wrap gap-2">
          {groups.map((g) => (
            <button key={g} onClick={() => setGroup(group === g ? "" : g)}
              className={`px-4 py-1.5 rounded-full text-sm font-bold border transition active:scale-95 ${
                group === g ? "bg-red-600 text-white border-red-600" : "border-gray-200 text-gray-600 hover:border-red-400"
              }`}>
              {g}
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-col md:flex-row gap-3 md:items-center">
          <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="📍 Search city..."
            className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-400" />

          <button onClick={pos ? () => setPos(null) : locate} disabled={locating}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold border transition active:scale-95 ${
              pos ? "bg-blue-600 text-white border-blue-600" : "border-blue-600 text-blue-600 hover:bg-blue-50"
            }`}>
            {locating ? "Locating..." : pos ? "📍 Near me: ON (click to clear)" : "📍 Near me"}
          </button>

          {pos && (
            <select value={radius} onChange={(e) => setRadius(Number(e.target.value))}
              className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm">
              {radii.map((r) => (
                <option key={r} value={r}>{r === 0 ? "Any distance" : `Within ${r} km`}</option>
              ))}
            </select>
          )}

          <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer select-none">
            <input type="checkbox" checked={onlyAvailable} onChange={(e) => setOnlyAvailable(e.target.checked)}
              className="w-4 h-4 accent-red-600" />
            Show only available
          </label>
        </div>

        {geoError && <p className="mt-3 text-sm text-red-600">{geoError}</p>}
      </div>

      {/* RESULT HEADER + VIEW TOGGLE */}
      <div className="mt-6 flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-gray-800">
          {results.length} blood bank(s) found
          {group && <span className="text-red-600"> · {group}</span>}
          {pos && <span className="text-blue-600 text-sm font-medium"> · sorted by distance</span>}
        </h1>

        <div className="grid grid-cols-2 bg-gray-100 rounded-xl p-1 shrink-0">
          {[["list", "☰ List"], ["map", "🗺️ Map"]].map(([v, label]) => (
            <button key={v} onClick={() => setView(v)}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition ${
                view === v ? "bg-white text-red-600 shadow" : "text-gray-500"
              }`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {view === "map" ? (
        <>
          <BankMap banks={mappable} userPos={pos} group={group} />
          {group && (
            <div className="mt-3 flex gap-4 text-xs text-gray-500">
              <span>🟢 Available</span><span>🟡 Low stock</span><span>⚪ Out of stock</span>
            </div>
          )}
          {mappable.length < results.length && (
            <p className="mt-2 text-xs text-gray-400">
              {results.length - mappable.length} bank(s) are not shown on the map because their location is unknown.
            </p>
          )}
        </>
      ) : (
        <div className="mt-4 grid md:grid-cols-2 gap-5">
          {results.map((b) => <BankCard key={b.id} bank={b} selectedGroup={group} distance={b.distance} />)}
        </div>
      )}

      {results.length === 0 && (
        <div className="text-center py-16 text-gray-500">
          <div className="text-5xl">😕</div>
          <p className="mt-3">No results found. Try another city, radius or blood group.</p>
        </div>
      )}
    </div>
  )
}