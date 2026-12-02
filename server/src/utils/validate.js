import { GROUPS } from '../models/Bank.js'

export function validateRegistration({ name, email, phone, city, password, role = "user", bloodGroup }) {
  if (!name || !email || !phone || !city || !password) return "Please fill in all required fields."
  if (password.length < 6) return "Password must be at least 6 characters."
  if (!/^\d{10}$/.test(phone)) return "Phone number must be 10 digits."
  if (!["user", "donor", "bank"].includes(role)) return "Invalid role."
  if (role === "donor" && !GROUPS.includes(bloodGroup)) return "Please select your blood group."
  return null
}