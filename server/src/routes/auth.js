import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import Bank from '../models/Bank.js'
import Donor from '../models/Donor.js'
import { GROUPS } from '../models/Bank.js'
import { protect } from '../middleware/auth.js'

const router = Router()
const sign = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" })

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, phone, city, password, role = "user", bloodGroup, bankName, license } = req.body

    if (!name || !email || !phone || !city || !password)
      return res.status(400).json({ message: "Please fill in all required fields." })
    if (password.length < 6)
      return res.status(400).json({ message: "Password must be at least 6 characters." })
    if (!/^\d{10}$/.test(phone))
      return res.status(400).json({ message: "Phone number must be 10 digits." })
    if (!["user", "donor", "bank"].includes(role))
      return res.status(400).json({ message: "Invalid role." })
    if (role === "donor" && !GROUPS.includes(bloodGroup))
      return res.status(400).json({ message: "Please select your blood group." })
    if (role === "bank" && (!bankName || !license))
      return res.status(400).json({ message: "Blood bank name and license are required." })

    if (await User.findOne({ email: email.toLowerCase() }))
      return res.status(409).json({ message: "An account with this email already exists." })

    const user = await User.create({
      name, email, phone, city, role,
      bloodGroup: role === "donor" ? bloodGroup : undefined,
      bankName: role === "bank" ? bankName : undefined,
      license: role === "bank" ? license : undefined,
      password: await bcrypt.hash(password, 10),
    })

    if (role === "bank") await Bank.create({ name: bankName, city, phone, owner: user._id })
    if (role === "donor") await Donor.create({ user: user._id })

    const { password: _, ...safe } = user.toObject()
    res.status(201).json({ token: sign(user._id), user: safe })
  } catch (e) { next(e) }
})

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body
    const user = await User.findOne({ email: (email || "").toLowerCase() })
    if (!user || !(await bcrypt.compare(password || "", user.password)))
      return res.status(401).json({ message: "Incorrect email or password." })

    const { password: _, ...safe } = user.toObject()
    res.json({ token: sign(user._id), user: safe })
  } catch (e) { next(e) }
})

router.get("/me", protect, (req, res) => res.json({ user: req.user }))

export default router