import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, required: true },
  city: { type: String, required: true, trim: true },
  countryCode: { type: String, default: "+91" },
  password: { type: String, required: true },
  role: { type: String, enum: ["user", "donor", "bank"], default: "user" },
  bloodGroup: String,
  bankName: String,
  license: String,
}, { timestamps: true })

export default mongoose.model("User", userSchema)