import jwt from 'jsonwebtoken'
import User from '../models/User.js'

export const protect = async (req, res, next) => {
  const header = req.headers.authorization || ""
  const token = header.startsWith("Bearer ") ? header.slice(7) : null
  if (!token) return res.status(401).json({ message: "Please login first." })

  try {
    const { id } = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(id).select("-password")
    if (!user) return res.status(401).json({ message: "User no longer exists." })
    req.user = user
    next()
  } catch (e) {
    console.error("JWT error:", e.message)
    res.status(401).json({ message: "Session expired. Please login again." })
  }
}

export const allow = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : res.status(403).json({ message: "You don't have access to this." })