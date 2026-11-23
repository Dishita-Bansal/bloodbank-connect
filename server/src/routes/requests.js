import { Router } from 'express'
import BloodRequest from '../models/BloodRequest.js'
import Bank, { GROUPS } from '../models/Bank.js'
import { protect, allow } from '../middleware/auth.js'

const router = Router()

// patient: send a request
router.post("/", protect, async (req, res, next) => {
  try {
    const { bankId, patient, phone, group, units, urgency } = req.body
    if (!bankId || !patient || !phone || !GROUPS.includes(group) || !(Number(units) >= 1))
      return res.status(400).json({ message: "Please provide valid request details." })
    if (!(await Bank.exists({ _id: bankId })))
      return res.status(404).json({ message: "Blood bank not found." })

    const request = await BloodRequest.create({
      bank: bankId, requestedBy: req.user._id,
      patient, phone, group, units: Number(units), urgency,
    })
    res.status(201).json(request)
  } catch (e) { next(e) }
})

// patient: my requests
router.get("/mine", protect, async (req, res, next) => {
  try {
    res.json(await BloodRequest.find({ requestedBy: req.user._id }).populate("bank", "name city phone").sort({ createdAt: -1 }))
  } catch (e) { next(e) }
})

// bank: incoming requests
router.get("/incoming", protect, allow("bank"), async (req, res, next) => {
  try {
    const bank = await Bank.findOne({ owner: req.user._id })
    res.json(await BloodRequest.find({ bank: bank._id }).sort({ createdAt: -1 }))
  } catch (e) { next(e) }
})

// bank: update status
const flow = { pending: ["accepted", "rejected"], accepted: ["fulfilled"] }

router.patch("/:id/status", protect, allow("bank"), async (req, res, next) => {
  try {
    const { status } = req.body
    const bank = await Bank.findOne({ owner: req.user._id })
    const request = await BloodRequest.findOne({ _id: req.params.id, bank: bank._id })
    if (!request) return res.status(404).json({ message: "Request not found." })

    if (!flow[request.status]?.includes(status))
      return res.status(400).json({ message: `Cannot change status from ${request.status} to ${status}.` })

    if (status === "fulfilled") {
      const current = bank.stock.get(request.group) || 0
      bank.stock.set(request.group, Math.max(0, current - request.units))
      await bank.save()
    }
    request.status = status
    await request.save()
    res.json(request)
  } catch (e) { next(e) }
})

export default router