import dns from 'node:dns'
dns.setServers(['8.8.8.8', '1.1.1.1'])

import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import connectDB from './config/db.js'
import authRoutes from './routes/auth.js'
import bankRoutes from './routes/banks.js'
import requestRoutes from './routes/requests.js'
import donorRoutes from './routes/donors.js'
import contactRoutes from './routes/contacts.js'
import sosRoutes from './routes/sos.js'
const app = express()

const allowedOrigins = [
  process.env.CLIENT_URL,
  "https://bloodbank-connect.vercel.app"
]

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true)
    } else {
      callback(new Error("Not allowed by CORS"))
    }
  },
  credentials: true
}))

app.use(express.json())
app.get("/api/health", (req, res) => res.json({ ok: true }))
app.use("/api/auth", authRoutes)
app.use("/api/banks", bankRoutes)
app.use("/api/requests", requestRoutes)
app.use("/api/donors", donorRoutes)
app.use("/api/contacts", contactRoutes)
app.use("/api/sos", sosRoutes)

app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ message: "Something went wrong on the server." })
})

connectDB()
  .then(() => app.listen(process.env.PORT, () => console.log(`Server running on port ${process.env.PORT}`)))
  .catch((e) => { console.error("DB connection failed:", e.message); process.exit(1) })