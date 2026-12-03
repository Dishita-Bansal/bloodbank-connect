export const COUNTRIES = [
  ["+91", "India"], ["+1", "USA / Canada"], ["+44", "UK"], ["+61", "Australia"],
  ["+971", "UAE"], ["+65", "Singapore"], ["+977", "Nepal"], ["+880", "Bangladesh"],
]

export default function PhoneInput({ code, onCode, value, onChange }) {
  return (
    <div className="flex gap-2">
      <select value={code} onChange={(e) => onCode(e.target.value)}
        className="w-28 border border-gray-200 rounded-xl px-2 py-3 bg-white outline-none focus:ring-2 focus:ring-red-400">
        {COUNTRIES.map(([c, n]) => <option key={c} value={c}>{c} {n}</option>)}
      </select>
      <input required inputMode="numeric" maxLength={10} pattern="\d{10}"
        title="Enter exactly 10 digits" placeholder="10-digit number"
        value={value} onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 10))}
        className="flex-1 min-w-0 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-red-400" />
    </div>
  )
}