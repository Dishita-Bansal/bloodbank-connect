import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { groups } from '../data/mockBanks'
import { useStock } from '../context/StockContext'
import BankCard from '../components/BankCard'

export default function Search() {
  const { banks } = useStock()
  const [params] = useSearchParams()
  const [group, setGroup] = useState(params.get("group") || "")
  const [city, setCity] = useState(params.get("city") || "")
  const [onlyAvailable, setOnlyAvailable] = useState(true)

  const results = banks
    .filter((b) => !city || b.city.toLowerCase().includes(city.toLowerCase()))
    .filter((b) => !group || !onlyAvailable || b.stock[group] > 0)
    .sort((a, b) => (group ? b.stock[group] - a.stock[group] : 0))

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
          <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer select-none">
            <input type="checkbox" checked={onlyAvailable} onChange={(e) => setOnlyAvailable(e.target.checked)}
                   className="w-4 h-4 accent-red-600" />
            Sirf available dikhao
          </label>
        </div>
      </div>

      <h1 className="mt-6 text-xl font-bold text-gray-800">
        {results.length} blood bank(s) mile
        {group && <span className="text-red-600"> · {group}</span>}
      </h1>

      <div className="mt-4 grid md:grid-cols-2 gap-5">
        {results.map((b) => <BankCard key={b.id} bank={b} selectedGroup={group} />)}
      </div>

      {results.length === 0 && (
        <div className="text-center py-16 text-gray-500">
          <div className="text-5xl">😕</div>
          <p className="mt-3">Koi result nahi mila. Doosra city ya blood group try karo.</p>
        </div>
      )}
    </div>
  )
}