import { createContext, useContext, useEffect, useState } from 'react'
import { mockBanks } from '../data/mockBanks'

const StockContext = createContext(null)

const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback }
  catch { return fallback }
}

export const timeAgo = (bank) => {
  if (!bank.updatedAt) return bank.updated
  const m = Math.floor((Date.now() - bank.updatedAt) / 60000)
  if (m < 1) return "just now"
  if (m < 60) return `${m} min ago`
  const h = Math.floor(m / 60)
  return h < 24 ? `${h} hours ago` : `${Math.floor(h / 24)} days ago`
}

const emptyStock = { "A+": 0, "A-": 0, "B+": 0, "B-": 0, "O+": 0, "O-": 0, "AB+": 0, "AB-": 0 }

export function StockProvider({ children }) {
  const [banks, setBanks] = useState(() => read("bc_banks", mockBanks))
  const [requests, setRequests] = useState(() => read("bc_requests", []))

  useEffect(() => localStorage.setItem("bc_banks", JSON.stringify(banks)), [banks])
  useEffect(() => localStorage.setItem("bc_requests", JSON.stringify(requests)), [requests])

  // create a bank entry for a bank user if it doesn't exist yet
  const ensureBank = (user) =>
    setBanks((prev) =>
      prev.some((b) => b.ownerEmail === user.email)
        ? prev
        : [...prev, {
            id: Date.now(),
            name: user.bankName || user.name,
            city: user.city,
            phone: user.phone,
            ownerEmail: user.email,
            stock: { ...emptyStock },
            updatedAt: Date.now(),
          }]
    )

  const saveStock = (bankId, stock) =>
    setBanks((prev) =>
      prev.map((b) => (b.id === bankId ? { ...b, stock, updatedAt: Date.now() } : b))
    )

  const saveLocation = (bankId, lat, lng) =>
    setBanks((prev) => prev.map((b) => (b.id === bankId ? { ...b, lat, lng } : b)))

  const addRequest = (req) =>
    setRequests((prev) => [{ ...req, id: Date.now(), status: "pending", createdAt: Date.now() }, ...prev])

  const setRequestStatus = (id, status) => {
    const req = requests.find((r) => r.id === id)
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)))

    // when fulfilled, deduct the units from stock
    if (status === "fulfilled" && req) {
      setBanks((prev) =>
        prev.map((b) =>
          b.id === req.bankId
            ? {
                ...b,
                stock: { ...b.stock, [req.group]: Math.max(0, b.stock[req.group] - req.units) },
                updatedAt: Date.now(),
              }
            : b
        )
      )
    }
  }

  return (
    <StockContext.Provider
      value={{ banks, requests, ensureBank, saveStock, saveLocation, addRequest, setRequestStatus }}
    >
      {children}
    </StockContext.Provider>
  )
}

export const useStock = () => useContext(StockContext)