import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import path from 'node:path'
import { connectDB } from './src/config/db.js'
import routes from './src/routes/index.js'
import { notFound, errorHandler } from './src/middleware/error.js'

const app = express()
const port = Number(process.env.PORT || 5000)

const origins = (process.env.CORS_ORIGINS || 'http://localhost:5173,http://localhost:5174,http://localhost:3000')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean)

app.use(cors({ origin: origins, credentials: true }))
app.use(express.json({ limit: '25mb' }))
app.use(express.urlencoded({ extended: true, limit: '25mb' }))
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'))

app.get('/api/health', (req, res) => res.json({ ok: true, service: 'ajay-backend-app' }))
app.use('/api', routes)
app.use('/uploads', express.static(path.resolve(process.env.UPLOAD_DIR || 'uploads')))

app.use(notFound)
app.use(errorHandler)

connectDB()
  .then(() => {
    app.listen(port, () => {
      console.log(`AJAY backend running on http://localhost:${port}/api`)
    })
  })
  .catch((err) => {
    console.error('Failed to start server:', err)
    process.exit(1)
  })
