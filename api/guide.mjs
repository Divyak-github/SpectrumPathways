import { guideHtml, visibleGuides } from '../server/guide-render.mjs'

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  try {
    const slug = typeof req.query.slug === 'string' ? req.query.slug : ''
    const html = guideHtml(await visibleGuides(), slug)
    if (!html) return res.status(404).send('Guide not found')
    return res.status(200).setHeader('Content-Type', 'text/html; charset=utf-8').send(html)
  } catch (error) {
    console.error('Guide rendering failed:', error)
    return res.status(503).send('Guides are temporarily unavailable.')
  }
}
