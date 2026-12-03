import mongoose from 'mongoose'

const schema = new mongoose.Schema({
  donor: { type: mongoose.Schema.Types.ObjectId, ref: "Donor", required: true },
  from: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  fromPhone: { type: String, required: true },
  countryCode: { type: String, default: "+91" },
  hospital: String,
  message: String,
  urgency: { type: String, enum: ["Normal", "Urgent (24 hrs)", "Critical (Now)"], default: "Normal" },
  status: { type: String, enum: ["pending", "accepted", "rejected"], default: "pending" },
}, { timestamps: true })

export default mongoose.model("ContactRequest", schema)