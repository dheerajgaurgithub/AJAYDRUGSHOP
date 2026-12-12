import 'dotenv/config'
import mongoose from 'mongoose'

try {
  await mongoose.connect(process.env.MONGODB_URI)
  console.log('MongoDB connection OK')
  await mongoose.disconnect()
  process.exit(0)
} catch (err) {
  console.error('MongoDB connection failed:', err.message)
  process.exit(1)
}
