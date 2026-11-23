import { Router } from 'express'
import Donor from '../models/Donor.js'
import { protect, allow } from '../middleware/auth.js'

const router = Router()
const DAY = 86400000
export const COOLDOWN_DAYS = 90

export const isEligible = (donor) => {
  if (!donor.history.length) return true
  const last = Math.max(...donor.history.map((h) => +new Date(h.date)))
  return Date.now() - last >= COOLDOWN_DAYS * DAY
}

// public: search donors (phone number is never returned here)
router.get("/search", async (req, res, next) => {
  try {
    const { group, city } = req.query
    const donors = await Donor.find({ available: true }).populate("user", "name city bloodGroup")
    const results = donors
      .filter(isEligible)
      .filter((d) => !group || d.user.bloodGroup === group)
      .filter((d) => !city || d.user.city.toLowerCase().includes(city.toLowerCase()))
      .map((d) => ({
        id: d._id,
        userId: d.user._id,
        name: d.user.name,
        city: d.user.city,
        bloodGroup: d.user.bloodGroup,
        donations: d.history.length,
      }))
    res.json(results)
  } catch (e) { next(e) }
})

router.get("/me", protect, allow("donor"), async (req, res, next) => {
  try {
    res.json(await Donor.findOne({ user: req.user._id }))
  } catch (e) { next(e) }
})

router.patch("/me/available", protect, allow("donor"), async (req, res, next) => {
  try {
    const donor = await Donor.findOne({ user: req.user._id })
    donor.available = !donor.available
    await donor.save()
    res.json(donor)
  } catch (e) { next(e) }
})

router.post("/me/donations", protect, allow("donor"), async (req, res, next) => {
  try {
    const { date, bank, units = 1 } = req.body
    if (!date || !bank) return res.status(400).json({ message: "Date and blood bank name are required." })
    if (new Date(date) > new Date()) return res.status(400).json({ message: "Donation date cannot be in the future." })

    const donor = await Donor.findOne({ user: req.user._id })
    donor.history.unshift({ date, bank, units: Number(units) })
    await donor.save()
    res.status(201).json(donor)
  } catch (e) { next(e) }
})

export default router