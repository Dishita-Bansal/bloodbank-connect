import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { groups } from '../data/mockBanks'
import CountUp from '../components/CountUp'

export default function Home() {
  const [group, setGroup] = useState("")
  const [city, setCity] = useState("")
  const navigate = useNavigate()

  const handleSearch = () =>
    navigate(`/search?group=${encodeURIComponent(group)}&city=${city}`)

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-red-50 via-white to-rose-100">
        <div className="absolute -top-20 -right-20 w-96 h-96 bg-red-200/50 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-rose-200/50 rounded-full blur-3xl" />

        <div className="relative max-w-6xl mx-auto px-4 py-20 grid md:grid-cols-2 gap-10 items-center">
          <div className="animate-fade-up">
            <span className="inline-block bg-red-100 text-red-700 text-xs font-semibold px-3 py-1 rounded-full">
              ● Live blood availability
            </span>
            <h1 className="mt-4 text-4xl md:text-6xl font-extrabold text-gray-900 leading-tight">
              Find Blood, <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-rose-500">
                Save a Life
              </span>
            </h1>
            <p className="mt-4 text-gray-600 text-lg">
              Check real-time blood stock at nearby blood banks, send requests, and connect with donors instantly.
            </p>

            {/* SEARCH CARD */}
            <div className="mt-8 bg-white p-5 rounded-2xl shadow-xl shadow-red-100">
              <p className="text-sm font-semibold text-gray-700 mb-2">Choose a blood group</p>
              <div className="grid grid-cols-4 gap-2">
                {groups.map((g) => (
                  <button
                    key={g}
                    onClick={() => setGroup(group === g ? "" : g)}
                    className={`py-2 rounded-xl font-bold border transition active:scale-95 ${
                      group === g
                        ? "bg-red-600 text-white border-red-600 shadow-lg shadow-red-200 scale-105"
                        : "bg-white text-gray-700 border-gray-200 hover:border-red-400 hover:text-red-600"
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>

              <div className="mt-4 flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  placeholder="📍 City (e.g. Patiala)"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  className="flex-1 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-red-400"
                />
                <button
                  onClick={handleSearch}
                  className="bg-red-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-red-700 active:scale-95 transition"
                >
                  Search →
                </button>
              </div>
            </div>
          </div>

          {/* Floating blood drop */}
          <div className="hidden md:flex justify-center">
            <div className="relative animate-float">
              <div className="w-64 h-64 rounded-full bg-gradient-to-br from-red-500 to-rose-700 flex items-center justify-center text-9xl shadow-2xl shadow-red-300">
                🩸
              </div>
              <div className="absolute -left-10 top-10 bg-white rounded-xl shadow-lg px-4 py-2 text-sm font-semibold">
                ✅ O+ Available
              </div>
              <div className="absolute -right-6 bottom-8 bg-white rounded-xl shadow-lg px-4 py-2 text-sm font-semibold">
                🚑 24x7 Emergency
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="max-w-6xl mx-auto px-4 -mt-8 relative z-10">
        <div className="bg-white rounded-2xl shadow-lg grid grid-cols-2 md:grid-cols-4 divide-x divide-gray-100">
          {[
            { n: 1250, l: "Blood Banks", s: "+" },
            { n: 48000, l: "Registered Donors", s: "+" },
            { n: 9200, l: "Lives Saved", s: "+" },
            { n: 24, l: "Hours Support", s: "x7" },
          ].map((x) => (
            <div key={x.l} className="p-6 text-center">
              <div className="text-3xl font-extrabold text-red-600">
                <CountUp end={x.n} suffix={x.s} />
              </div>
              <div className="text-sm text-gray-500 mt-1">{x.l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-center text-gray-800">How it Works?</h2>
        <div className="mt-10 grid md:grid-cols-3 gap-6">
          {[
            { i: "🔍", t: "Search", d: "Select your blood group and city to check availability" },
            { i: "📩", t: "Request", d: "Send a direct request to the blood bank or call them." },
            { i: "❤️", t: "Get Blood", d: "Collect the blood once your request is confirmed" },
          ].map((s, idx) => (
            <div key={s.t} className="bg-white rounded-2xl p-6 shadow hover:shadow-xl hover:-translate-y-1 transition">
              <div className="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center text-3xl">{s.i}</div>
              <h3 className="mt-4 font-bold text-lg">{idx + 1}. {s.t}</h3>
              <p className="text-gray-500 text-sm mt-1">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* EMERGENCY */}
      <section className="max-w-6xl mx-auto px-4 pb-20">
        <div className="bg-gradient-to-r from-red-600 to-rose-600 rounded-3xl p-8 md:p-12 text-white flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-2xl md:text-3xl font-bold">🚨 Facing an Emergency?</h3>
            <p className="mt-2 text-red-100">Send an SOS alert to instantly notify matching donors near you.</p>
          </div>
          <Link to="/search" className="relative bg-white text-red-600 font-bold px-8 py-3 rounded-full hover:scale-105 transition">
            <span className="absolute inset-0 rounded-full bg-white animate-ping opacity-30" />
            <span className="relative">Send SOS</span>
          </Link>
        </div>
      </section>

      <footer className="text-center text-sm text-gray-400 pb-8">
        © 2026 BloodBank Connect. Made with ❤️ to save lives.
      </footer>
    </div>
  )
}