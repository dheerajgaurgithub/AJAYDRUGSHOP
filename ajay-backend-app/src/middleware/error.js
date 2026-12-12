import { AppError } from '../utils/helpers.js'

export const notFound = (req, res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404))
}

export const errorHandler = (err, req, res, next) => {
  const status = err.status || (err.name === 'ValidationError' ? 400 : err.name === 'CastError' ? 400 : 500)
  const message = err.message || 'Internal server error'
  if (status >= 500) console.error(err)
  res.status(status).json({ message, ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }) })
}
