import express from 'express'
import {
  createShortUrl,
  getAllUrls,
  getUrlById,
  updateUrl,
  deleteUrl,
  getUrlStats,
} from '../controllers/urlController.js'

const router = express.Router()

// POST   /api/urls        — Create short URL
router.post('/', createShortUrl)

// GET    /api/urls        — Get all URLs
router.get('/', getAllUrls)

// GET    /api/urls/:id    — Get single URL
router.get('/:id', getUrlById)

// PUT    /api/urls/:id    — Update URL
router.put('/:id', updateUrl)

// DELETE /api/urls/:id    — Delete URL
router.delete('/:id', deleteUrl)

// GET    /api/urls/:id/stats — Get URL click stats
router.get('/:id/stats', getUrlStats)

export default router
