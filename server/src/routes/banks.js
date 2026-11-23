import { Router } from 'express'
import Bank, { GROUPS } from '../models/Bank.js'
import { protect, allow } from '../middleware/auth.js'

const router = Router()

// public: list all banks
router.get("/", async (req, res, next) => {
  try {
    res.json(await Bank.find().sort({ updatedAt: -1 }))
  } catch (e) { next(e) }
})

// bank owner: my bank
router.get("/mine", protect, allow("bank"), async (req, res, next) => {
  try {
    const bank = await Bank.findOne({ owner: req.user._id })
    if (!bank) return res.status(404).json({ message: "Bank not found." })
    res.json(bank)
  } catch (e) { next(e) }
})

router.put("/mine/stock", protect, allow("bank"), async (req, res, next) => {
  try {
    const { stock } = req.body
    const clean = {}
    for (const g of GROUPS) {
      const n = Number(stock?.[g])
      if (!Number.isInteger(n) || n < 0)
        return res.status(400).json({ message: `Invalid stock value for ${g}.` })
      clean[g] = n
    }
    const bank = await Bank.findOne({ owner: req.user._id })
    bank.stock = new Map(Object.entries(clean))
    await bank.save()
    res.json(bank)
  } catch (e) { next(e) }
})

router.put("/mine/location", protect, allow("bank"), async (req, res, next) => {
  try {
    const { lat, lng } = req.body
    if (typeof lat !== "number" || typeof lng !== "number")
      return res.status(400).json({ message: "Valid lat and lng are required." })
    const bank = await Bank.findOneAndUpdate({ owner: req.user._id }, { lat, lng }, { new: true })
    res.json(bank)
  } catch (e) { next(e) }
})

export default router