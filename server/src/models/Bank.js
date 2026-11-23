import mongoose from 'mongoose'

export const GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"]
export const emptyStock = () => Object.fromEntries(GROUPS.map((g) => [g, 0]))

const bankSchema = new mongoose.Schema({
  name: { type: String, required: true },
  city: { type: String, required: true },
  phone: String,
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  stock: { type: Map, of: Number, default: () => emptyStock() },
  lat: Number,
  lng: Number,
}, { timestamps: true, toJSON: { flattenMaps: true } })

export default mongoose.model("Bank", bankSchema)