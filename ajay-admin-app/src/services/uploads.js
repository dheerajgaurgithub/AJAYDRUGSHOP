import { api } from './api'

export const uploadImage = async (file) => {
  const data = new FormData()
  data.append('file', file)
  const res = await api.post('/uploads/image', data, { headers: { 'Content-Type': 'multipart/form-data' } })
  return res.url
}
