import mongoose from 'mongoose'

const schema = new mongoose.Schema({
  bank: { type: mongoose.Schema.Types.ObjectId, ref: "Bank", required: true },
  requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  patient: { type: String, required: true },
  countryCode: { type: String, default: "+91" },
  phone: { type: String, required: true },
  group: { type: String, required: true },
  units: { type: Number, required: true, min: 1 },
  urgency: { type: String, enum: ["Normal", "Urgent (24 hrs)", "Critical (Now)"], default: "Normal" },
  status: { type: String, enum: ["pending", "accepted", "rejected", "fulfilled"], default: "pending" },
}, { timestamps: true })

export default mongoose.model("BloodRequest", schema)