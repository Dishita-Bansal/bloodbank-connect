import dns from 'node:dns'
dns.setServers(['8.8.8.8', '1.1.1.1'])

import 'dotenv/config'
import mongoose from 'mongoose'
import Bank from './models/Bank.js'

const banks = [
  { name: "Government Rajindra Hospital Blood Bank", city: "Patiala", phone: "0175-2212345",
    stock: { "A+": 12, "A-": 2, "B+": 8, "B-": 0, "O+": 20, "O-": 1, "AB+": 5, "AB-": 0 } },
  { name: "Red Cross Blood Bank", city: "Patiala", phone: "0175-2300456",
    stock: { "A+": 4, "A-": 0, "B+": 15, "B-": 3, "O+": 9, "O-": 0, "AB+": 2, "AB-": 1 } },
  { name: "PGIMER Blood Centre", city: "Chandigarh", phone: "0172-2755555",
    stock: { "A+": 30, "A-": 6, "B+": 25, "B-": 4, "O+": 40, "O-": 7, "AB+": 10, "AB-": 2 } },
]

await mongoose.connect(process.env.MONGO_URI)
await Bank.deleteMany({ owner: { $exists: false } }) // only remove old sample banks
await Bank.insertMany(banks)
console.log("Seeded", banks.length, "banks")
await mongoose.disconnect()