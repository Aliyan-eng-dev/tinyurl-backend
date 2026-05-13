import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import connectDB from './config/db.js'
import urlRoutes from './routes/url.js'
import errorHandler from './middleware/errorHandler.js'

dotenv.config()

const app = express()

// Connect to MongoDB
connectDB()

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Routes
app.use('/api/urls', urlRoutes)

// Redirect short URL
app.get('/:shortCode', async (req, res) => {
  const { shortCode } = req.params
  try {
    const { default: Url } = await import('./models/Url.js')
    const url = await Url.findOne({ shortCode })

    if (!url) {
      return res.status(404).json({ success: false, message: 'Short URL not found' })
    }

    // Increment click count
    url.clicks += 1
    await url.save()

    return res.redirect(url.originalUrl)
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error' })
  }
})

// Health check
app.get('/', (req, res) => {
  res.json({ success: true, message: 'TinyURL Backend is running!' })
})

// Error Handler Middleware
app.use(errorHandler)

const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`)
})
