import { useState } from 'react'
import { useStock } from '../context/StockContext'
import { groups } from '../data/mockBanks'

const field = "w-full border border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-400"

export default function RequestModal({ bank, defaultGroup, onClose }) {
  const { addRequest } = useStock()
  const [sent, setSent] = useState(false)
  const [form, setForm] = useState({
    patient: "", phone: "", group: defaultGroup || "O+", units: 1, urgency: "Normal",
  })
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    addRequest({ ...form, units: Number(form.units), bankId: bank.id })
    setSent(true)
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-md p-6 animate-fade-up" onClick={(e) => e.stopPropagation()}>
        {sent ? (
          <div className="text-center py-6">
            <div className="text-6xl">✅</div>
            <h3 className="mt-3 text-xl font-bold">Request Sent!</h3>
            <p className="text-gray-500 text-sm mt-1">{bank.name} ke dashboard me aapki request pahunch gayi.</p>
            <button onClick={onClose} className="mt-5 bg-red-600 text-white px-6 py-2 rounded-xl">Close</button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-bold">Request Blood</h3>
                <p className="text-xs text-gray-500">{bank.name}</p>
              </div>
              <button type="button" onClick={onClose} className="text-gray-400 text-xl">✕</button>
            </div>
            <input required placeholder="Patient name" value={form.patient} onChange={set("patient")} className={field} />
            <input required placeholder="Phone number" value={form.phone} onChange={set("phone")} className={field} />
            <div className="flex gap-3">
              <select value={form.group} onChange={set("group")} className="flex-1 border border-gray-200 rounded-xl px-3 py-2.5">
                {groups.map((g) => <option key={g}>{g}</option>)}
              </select>
              <input type="number" min="1" value={form.units} onChange={set("units")}
                className="w-24 border border-gray-200 rounded-xl px-3 py-2.5" />
            </div>
            <select value={form.urgency} onChange={set("urgency")} className="w-full border border-gray-200 rounded-xl px-3 py-2.5">
              <option>Normal</option>
              <option>Urgent (24 hrs)</option>
              <option>Critical (Now)</option>
            </select>
            <button className="w-full bg-red-600 text-white py-3 rounded-xl font-semibold hover:bg-red-700 active:scale-95 transition">
              Send Request
            </button>
          </form>
        )}
      </div>
    </div>
  )
}