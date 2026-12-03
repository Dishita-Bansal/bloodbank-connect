import mongoose from 'mongoose'

const schema = new mongoose.Schema({
  requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  patient: { type: String, required: true },
  phone: { type: String, required: true },
  group: { type: String, required: true },
  units: { type: Number, required: true, min: 1 },
  countryCode: { type: String, default: "+91" },
  hospital: String,
  city: { type: String, required: true },
  message: String,
  status: { type: String, enum: ["open", "fulfilled", "cancelled"], default: "open" },
  alerts: [{
    donor: { type: mongoose.Schema.Types.ObjectId, ref: "Donor" },
    status: { type: String, enum: ["pending", "accepted", "declined"], default: "pending" },
  }],
  banks: [{ bankId: String, name: String, phone: String, units: Number }],
}, { timestamps: true })

export default mongoose.model("Sos", schema)