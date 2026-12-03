import { Router } from 'express'
import BloodRequest from '../models/BloodRequest.js'
import Bank, { GROUPS } from '../models/Bank.js'
import { protect, allow } from '../middleware/auth.js'
import { isPhone, isCode } from '../utils/phone.js'

const router = Router()

// patient: send a request (cannot ask for more than the bank has)
router.post("/", protect, async (req, res, next) => {
  try {
    const { bankId, patient, phone, countryCode = "+91", group, units, urgency } = req.body
    const n = Number(units)
    if (!bankId || !patient || !GROUPS.includes(group) || !Number.isInteger(n) || n < 1)
      return res.status(400).json({ message: "Please provide valid request details." })
    if (!isPhone(phone) || !isCode(countryCode))
      return res.status(400).json({ message: "Phone number must be exactly 10 digits." })

    const bank = await Bank.findById(bankId)
    if (!bank) return res.status(404).json({ message: "Blood bank not found." })

    const available = bank.stock.get(group) || 0
    if (n > available)
      return res.status(400).json({ message: `Only ${available} unit(s) of ${group} available at this bank.` })

    const request = await BloodRequest.create({
      bank: bankId, requestedBy: req.user._id,
      patient, phone, countryCode, group, units: n, urgency,
    })
    res.status(201).json(request)
  } catch (e) { next(e) }
})

router.get("/mine", protect, async (req, res, next) => {
  try {
    res.json(await BloodRequest.find({ requestedBy: req.user._id })
      .populate("bank", "name city phone").sort({ createdAt: -1 }))
  } catch (e) { next(e) }
})

router.get("/incoming", protect, allow("bank"), async (req, res, next) => {
  try {
    const bank = await Bank.findOne({ owner: req.user._id })
    res.json(await BloodRequest.find({ bank: bank._id }).sort({ createdAt: -1 }))
  } catch (e) { next(e) }
})

const flow = { pending: ["accepted", "rejected"], accepted: ["fulfilled"] }

router.patch("/:id/status", protect, allow("bank"), async (req, res, next) => {
  try {
    const { status } = req.body
    const bank = await Bank.findOne({ owner: req.user._id })
    const request = await BloodRequest.findOne({ _id: req.params.id, bank: bank._id })
    if (!request) return res.status(404).json({ message: "Request not found." })

    if (!flow[request.status]?.includes(status))
      return res.status(400).json({ message: `Cannot change status from ${request.status} to ${status}.` })

    // stock is reserved (deducted) when the bank accepts
    if (status === "accepted") {
      const current = bank.stock.get(request.group) || 0
      if (current < request.units)
        return res.status(400).json({ message: `Not enough stock. Available: ${current}, requested: ${request.units}.` })
      bank.stock.set(request.group, current - request.units)
      await bank.save()
    }

    request.status = status
    await request.save()
    res.json(request)
  } catch (e) { next(e) }
})

export default router