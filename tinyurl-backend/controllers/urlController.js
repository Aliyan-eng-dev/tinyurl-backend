import { nanoid } from 'nanoid'
import validUrl from 'valid-url'
import Url from '../models/Url.js'

// ✅ CREATE — Shorten a URL
export const createShortUrl = async (req, res) => {
  const { originalUrl, customAlias } = req.body

  // Validate URL
  if (!validUrl.isUri(originalUrl)) {
    return res.status(400).json({ success: false, message: 'Invalid URL. Please enter a valid URL.' })
  }

  try {
    // If custom alias provided, check if it already exists
    if (customAlias) {
      const existing = await Url.findOne({ shortCode: customAlias })
      if (existing) {
        return res.status(400).json({ success: false, message: 'Custom alias already taken. Try another.' })
      }
    }

    const shortCode = customAlias || nanoid(7)
    const shortUrl = `${process.env.BASE_URL || 'http://localhost:5000'}/${shortCode}`

    const newUrl = await Url.create({
      originalUrl,
      shortCode,
      shortUrl,
      customAlias: customAlias || null,
    })

    return res.status(201).json({
      success: true,
      message: 'Short URL created successfully!',
      data: newUrl,
    })
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message })
  }
}

// ✅ READ ALL — Get all URLs
export const getAllUrls = async (req, res) => {
  try {
    const urls = await Url.find().sort({ createdAt: -1 })
    return res.status(200).json({
      success: true,
      count: urls.length,
      data: urls,
    })
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message })
  }
}

// ✅ READ ONE — Get single URL by ID
export const getUrlById = async (req, res) => {
  try {
    const url = await Url.findById(req.params.id)
    if (!url) {
      return res.status(404).json({ success: false, message: 'URL not found' })
    }
    return res.status(200).json({ success: true, data: url })
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message })
  }
}

// ✅ UPDATE — Update original URL or custom alias
export const updateUrl = async (req, res) => {
  const { originalUrl, customAlias, isActive } = req.body

  try {
    const url = await Url.findById(req.params.id)
    if (!url) {
      return res.status(404).json({ success: false, message: 'URL not found' })
    }

    // Validate new URL if provided
    if (originalUrl && !validUrl.isUri(originalUrl)) {
      return res.status(400).json({ success: false, message: 'Invalid URL format' })
    }

    // Check custom alias conflict
    if (customAlias && customAlias !== url.shortCode) {
      const existing = await Url.findOne({ shortCode: customAlias })
      if (existing) {
        return res.status(400).json({ success: false, message: 'Custom alias already taken' })
      }
      url.shortCode = customAlias
      url.shortUrl = `${process.env.BASE_URL || 'http://localhost:5000'}/${customAlias}`
      url.customAlias = customAlias
    }

    if (originalUrl) url.originalUrl = originalUrl
    if (typeof isActive === 'boolean') url.isActive = isActive

    await url.save()

    return res.status(200).json({
      success: true,
      message: 'URL updated successfully!',
      data: url,
    })
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message })
  }
}

// ✅ DELETE — Delete a URL
export const deleteUrl = async (req, res) => {
  try {
    const url = await Url.findByIdAndDelete(req.params.id)
    if (!url) {
      return res.status(404).json({ success: false, message: 'URL not found' })
    }
    return res.status(200).json({ success: true, message: 'URL deleted successfully!' })
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message })
  }
}

// ✅ GET STATS — Get click stats for a URL
export const getUrlStats = async (req, res) => {
  try {
    const url = await Url.findById(req.params.id)
    if (!url) {
      return res.status(404).json({ success: false, message: 'URL not found' })
    }
    return res.status(200).json({
      success: true,
      data: {
        originalUrl: url.originalUrl,
        shortUrl: url.shortUrl,
        clicks: url.clicks,
        createdAt: url.createdAt,
        isActive: url.isActive,
      },
    })
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message })
  }
}
