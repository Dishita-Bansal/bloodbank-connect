import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import api, { errMsg } from '../api'
import { useAuth } from './AuthContext'

const DonorContext = createContext(null)

export const COOLDOWN_DAYS = 90
const DAY = 86400000

// history items: { _id, date, bank, units }
export function getEligibility(history = []) {
  if (!history.length) return { eligible: true, daysLeft: 0, last: null, next: null }
  const last = Math.max(...history.map((h) => new Date(h.date).getTime()))
  const next = new Date(last + COOLDOWN_DAYS * DAY)
  const daysLeft = Math.ceil((next - Date.now()) / DAY)
  return { eligible: daysLeft <= 0, daysLeft: Math.max(0, daysLeft), last: new Date(last), next }
}

export function DonorProvider({ children }) {
  const { user } = useAuth()
  const [me, setMe] = useState(null)          // my donor profile (donor role)
  const [incoming, setIncoming] = useState([]) // contact requests I received (donor role)
  const [sent, setSent] = useState([])         // contact requests I sent (any logged-in user)

  const loadMe = useCallback(async () => {
    try {
      const [d, i] = await Promise.all([api.get("/donors/me"), api.get("/contacts/incoming")])
      setMe(d.data)
      setIncoming(i.data)
    } catch (e) { console.error(errMsg(e)) }
  }, [])

  const loadSent = useCallback(async () => {
    try {
      const res = await api.get("/contacts/sent")
      setSent(res.data)
    } catch (e) { console.error(errMsg(e)) }
  }, [])

  useEffect(() => {
    setMe(null); setIncoming([]); setSent([])
    if (!user) return
    if (user.role === "donor") loadMe()
    loadSent()
  }, [user?.email, user?.role, loadMe, loadSent])

  const toggleAvailable = async () => {
    try {
      const res = await api.patch("/donors/me/available")
      setMe(res.data)
    } catch (e) { return { ok: false, error: errMsg(e) } }
  }

  const addDonation = async (donation) => {
    try {
      const res = await api.post("/donors/me/donations", donation)
      setMe(res.data)
      return { ok: true }
    } catch (e) { return { ok: false, error: errMsg(e) } }
  }

  const sendContact = async (payload) => {
    try {
      await api.post("/contacts", payload)
      await loadSent()
      return { ok: true }
    } catch (e) { return { ok: false, error: errMsg(e) } }
  }

  const setContactStatus = async (id, status) => {
    try {
      await api.patch(`/contacts/${id}/status`, { status })
      await loadMe()
      return { ok: true }
    } catch (e) { return { ok: false, error: errMsg(e) } }
  }

  const searchDonors = async (group, city) => {
    try {
      const res = await api.get("/donors/search", { params: { group, city } })
      return res.data
    } catch (e) { return [] }
  }

  return (
    <DonorContext.Provider
      value={{ me, incoming, sent, toggleAvailable, addDonation, sendContact, setContactStatus, searchDonors }}
    >
      {children}
    </DonorContext.Provider>
  )
}

export const useDonors = () => useContext(DonorContext)