import 'dotenv/config'
import mongoose from 'mongoose'

const uri = process.env.MONGODB_URI
if (!uri) throw new Error('MONGODB_URI is missing')

await mongoose.connect(uri)
const col = mongoose.connection.db.collection('settings')
const result = await col.updateOne(
  { key: 'settings' },
  {
    $set: {
      'shop.name': 'AJAY DRUG SHOP',
      'shop.shopName': 'AJAY DRUG SHOP',
      'shop.phone': '+91 9927270090',
      'shop.email': 'ajaydrugshop@gmail.com',
      'shop.mapsUrl': 'https://maps.app.goo.gl/2jK3Zwjw2b2hbHYR6',
      'operations.freeDeliveryAbove': 149,
      'operations.deliveryCharges': 40,
    },
  },
  { upsert: true },
)
console.log(JSON.stringify(result))
await mongoose.disconnect()
