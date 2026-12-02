import { Router } from 'express'
import Sos from '../models/Sos.js'
import Donor from '../models/Donor.js'
import Bank, { GROUPS } from '../models/Bank.js'
import { isEligible } from './donors.js'
import { protect, allow } from '../middleware/auth.js'

const router = Router()

// patient: send an SOS
router.post("/", protect, async (req, res, next) => {
  try {
    const { patient, phone, group, units, hospital, city, message } = req.body
    if (!patient || !phone || !city || !GROUPS.includes(group) || !(Number(units) >= 1))
      return res.status(400).json({ message: "Please provide valid SOS details." })
    if (!/^\d{10}$/.test(phone))
      return res.status(400).json({ message: "Phone number must be 10 digits." })
    if (await Sos.exists({ requestedBy: req.user._id, status: "open" }))
      return res.status(409).json({ message: "You already have an active SOS. Close it before sending a new one." })

    const cityLc = city.trim().toLowerCase()

    const donors = await Donor.find({ available: true }).populate("user", "city bloodGroup")
    const matched = donors
      .filter(isEligible)
      .filter((d) => d.user
        && String(d.user._id) !== String(req.user._id)
        && d.user.bloodGroup === group
        && d.user.city.trim().toLowerCase() === cityLc)

    const allBanks = await Bank.find()
    const banks = allBanks
      .filter((b) => b.city.trim().toLowerCase() === cityLc && (b.stock.get(group) || 0) > 0)
      .map((b) => ({ bankId: String(b._id), name: b.name, phone: b.phone, units: b.stock.get(group) }))

    const sos = await Sos.create({
      requestedBy: req.user._id, patient, phone, group, units: Number(units),
      hospital, city: city.trim(), message,
      alerts: matched.map((d) => ({ donor: d._id })),
      banks,
    })

    res.status(201).json({ id: sos._id, donorsAlerted: matched.length, banksWithStock: banks.length })
  } catch (e) { next(e) }
})

// patient: my SOS list (donor phone only after accept)
router.get("/mine", protect, async (req, res, next) => {
  try {
    const list = await Sos.find({ requestedBy: req.user._id })
      .populate({ path: "alerts.donor", populate: { path: "user", select: "name phone" } })
      .sort({ createdAt: -1 })
      .limit(10)

    res.json(list.map((s) => ({
      id: s._id,
      group: s.group, units: s.units, hospital: s.hospital, city: s.city,
      status: s.status, createdAt: s.createdAt, banks: s.banks,
      alerted: s.alerts.length,
      declined: s.alerts.filter((a) => a.status === "declined").length,
      accepted: s.alerts
        .filter((a) => a.status === "accepted" && a.donor?.user)
        .map((a) => ({ name: a.donor.user.name, phone: a.donor.user.phone })),
    })))
  } catch (e) { next(e) }
})

// donor: SOS alerts sent to me (patient phone only after I accept)
router.get("/incoming", protect, allow("donor"), async (req, res, next) => {
  try {
    const donor = await Donor.findOne({ user: req.user._id })
    const list = await Sos.find({ "alerts.donor": donor._id })
      .populate("requestedBy", "name")
      .sort({ createdAt: -1 })
      .limit(20)

    res.json(list.map((s) => {
      const mine = s.alerts.find((a) => String(a.donor) === String(donor._id))
      return {
        id: s._id,
        patient: s.patient, group: s.group, units: s.units,
        hospital: s.hospital, city: s.city, message: s.message,
        sosStatus: s.status, myStatus: mine.status, createdAt: s.createdAt,
        phone: mine.status === "accepted" ? s.phone : null,
      }
    }))
  } catch (e) { next(e) }
})

// donor: accept or decline
router.patch("/:id/respond", protect, allow("donor"), async (req, res, next) => {
  try {
    const { status } = req.body
    if (!["accepted", "declined"].includes(status))
      return res.status(400).json({ message: "Invalid status." })

    const donor = await Donor.findOne({ user: req.user._id })
    const sos = await Sos.findById(req.params.id)
    const alert = sos?.alerts.find((a) => String(a.donor) === String(donor._id))
    if (!alert) return res.status(404).json({ message: "SOS not found." })
    if (sos.status !== "open") return res.status(400).json({ message: "This SOS is already closed." })
    if (alert.status !== "pending") return res.status(400).json({ message: "You already responded." })

    alert.status = status
    await sos.save()
    res.json({ ok: true })
  } catch (e) { next(e) }
})

// patient: close my SOS
router.patch("/:id/close", protect, async (req, res, next) => {
  try {
    const { status } = req.body
    if (!["fulfilled", "cancelled"].includes(status))
      return res.status(400).json({ message: "Invalid status." })
    const sos = await Sos.findOne({ _id: req.params.id, requestedBy: req.user._id })
    if (!sos) return res.status(404).json({ message: "SOS not found." })
    sos.status = status
    await sos.save()
    res.json({ ok: true })
  } catch (e) { next(e) }
})

export default router