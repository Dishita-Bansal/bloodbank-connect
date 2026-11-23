import mongoose from 'mongoose'

const donorSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  available: { type: Boolean, default: true },
  history: [{
    date: { type: Date, required: true },
    bank: { type: String, required: true },
    units: { type: Number, default: 1, min: 1, max: 2 },
  }],
}, { timestamps: true })

export default mongoose.model("Donor", donorSchema)