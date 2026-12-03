import { Router } from 'express'
import ContactRequest from '../models/ContactRequest.js'
import Donor from '../models/Donor.js'
import { protect, allow } from '../middleware/auth.js'
import { isPhone, isCode } from '../utils/phone.js'

const router = Router()

// send a contact request to a donor
router.post("/", protect, async (req, res, next) => {
  try {
    const { donorId, phone, hospital, message, urgency } = req.body
    const donor = await Donor.findById(donorId)
    if (!donor) return res.status(404).json({ message: "Donor not found." })
    if (String(donor.user) === String(req.user._id))
      return res.status(400).json({ message: "You cannot contact yourself." })
    if (!isPhone(phone) || !isCode(countryCode))
  return res.status(400).json({ message: "Phone number must be exactly 10 digits." })

    const existing = await ContactRequest.findOne({ donor: donorId, from: req.user._id, status: { $in: ["pending", "accepted"] } })
    if (existing) return res.status(409).json({ message: "You already have an active request with this donor." })

    const contact = await ContactRequest.create({
      donor: donorId, from: req.user._id, fromPhone: phone, hospital, message, urgency,
    })
    res.status(201).json(contact)
  } catch (e) { next(e) }
})

// donor: requests I received (requester phone is visible to the donor)
router.get("/incoming", protect, allow("donor"), async (req, res, next) => {
  try {
    const donor = await Donor.findOne({ user: req.user._id })
    const list = await ContactRequest.find({ donor: donor._id }).populate("from", "name").sort({ createdAt: -1 })
    res.json(list)
  } catch (e) { next(e) }
})

// requester: requests I sent. Donor phone appears ONLY when accepted
router.get("/sent", protect, async (req, res, next) => {
  try {
    const list = await ContactRequest.find({ from: req.user._id })
      .populate({ path: "donor", populate: { path: "user", select: "name phone" } })
      .sort({ createdAt: -1 })

    res.json(list.map((c) => ({
      id: c._id,
      donorId: c.donor._id,
      donorName: c.donor.user.name,
      status: c.status,
      donorPhone: c.status === "accepted" ? c.donor.user.phone : null,
      createdAt: c.createdAt,
    })))
  } catch (e) { next(e) }
})

router.patch("/:id/status", protect, allow("donor"), async (req, res, next) => {
  try {
    const { status } = req.body
    if (!["accepted", "rejected"].includes(status))
      return res.status(400).json({ message: "Invalid status." })

    const donor = await Donor.findOne({ user: req.user._id })
    const contact = await ContactRequest.findOne({ _id: req.params.id, donor: donor._id })
    if (!contact) return res.status(404).json({ message: "Request not found." })
    if (contact.status !== "pending") return res.status(400).json({ message: "This request was already answered." })

    contact.status = status
    await contact.save()
    res.json(contact)
  } catch (e) { next(e) }
})

export default router