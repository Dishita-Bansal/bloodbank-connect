import { useState } from 'react'
import RequestModal from './RequestModal'
import { timeAgo } from '../context/StockContext'

const MAX = 40

export default function BankCard({ bank, selectedGroup, distance }) {
  const [showModal, setShowModal] = useState(false)
  const units = selectedGroup ? bank.stock[selectedGroup] : null

  const color = (n) => (n === 0 ? "bg-gray-300" : n < 5 ? "bg-yellow-400" : "bg-green-500")
  const badge = (n) =>
    n === 0 ? ["Out of stock", "bg-gray-100 text-gray-500"]
    : n < 5 ? ["Low stock", "bg-yellow-100 text-yellow-700"]
    : ["Available", "bg-green-100 text-green-700"]

  return (
    <div className="bg-white rounded-2xl shadow hover:shadow-xl hover:-translate-y-1 transition p-5 animate-fade-up">
      <div className="flex justify-between items-start gap-3">
        <div>
          <h2 className="font-bold text-gray-800 leading-snug">{bank.name}</h2>
          <p className="text-sm text-gray-500 mt-1">
  📍 {bank.city} · 🕒 Updated {timeAgo(bank)}
  {distance != null && <span className="text-blue-600 font-semibold"> · {distance.toFixed(1)} km away</span>}
</p>
        </div>
        {units !== null && (
          <span className={`shrink-0 text-xs font-semibold px-3 py-1 rounded-full ${badge(units)[1]}`}>
            {selectedGroup}: {units} · {badge(units)[0]}
          </span>
        )}
      </div>

      <div className="mt-4 space-y-2">
        {Object.entries(bank.stock).map(([g, n]) => (
          <div key={g} className={`flex items-center gap-3 ${selectedGroup === g ? "font-bold" : ""}`}>
            <span className="w-8 text-sm text-gray-700">{g}</span>
            <div className="flex-1 h-2.5 bg-gray-100 rounded-full overflow-hidden">
              <div className={`h-full rounded-full transition-all duration-700 ${color(n)}`}
                   style={{ width: `${Math.min((n / MAX) * 100, 100)}%` }} />
            </div>
            <span className="w-6 text-right text-sm text-gray-600">{n}</span>
          </div>
        ))}
      </div>

      <div className="mt-5 flex gap-3">
        <a href={`tel:${bank.phone}`} className="flex-1 text-center border border-gray-200 rounded-xl py-2 text-sm font-medium hover:bg-gray-50">
          📞 Call
        </a>
        <button onClick={() => setShowModal(true)}
                className="flex-1 bg-red-600 text-white rounded-xl py-2 text-sm font-semibold hover:bg-red-700 active:scale-95 transition">
          Request Blood
        </button>
      </div>

      {showModal && (
        <RequestModal bank={bank} defaultGroup={selectedGroup} onClose={() => setShowModal(false)} />
      )}
    </div>
  )
}