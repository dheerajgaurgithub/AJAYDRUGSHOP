import 'dotenv/config'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const uri = process.env.MONGODB_URI
if (!uri) throw new Error('MONGODB_URI is not set')

await mongoose.connect(uri)

const email = 'ajaydrugshop@gmail.com'
const mobile = 'admin-ajaydrugshop'
const passwordHash = await bcrypt.hash('Estbin1997', 10)
const now = new Date()

const result = await mongoose.connection.db.collection('users').updateOne(
  { email },
  {
    $set: {
      name: 'AJAY DRUG SHOP Admin',
      mobile,
      passwordHash,
      role: 'admin',
      jobRole: 'owner',
      designation: 'Owner / Pharmacist',
      status: 'active',
      permissions: {},
      updatedAt: now,
    },
    $setOnInsert: { email, createdAt: now },
  },
  { upsert: true },
)

console.log(JSON.stringify(result))
await mongoose.disconnect()
