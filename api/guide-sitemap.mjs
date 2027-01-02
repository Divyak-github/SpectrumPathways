import { guideSitemap, visibleGuides } from '../server/guide-render.mjs'

export default async function handler(_req, res) {
  res.setHeader('Cache-Control', 'no-store')
  try {
    const xml = guideSitemap(await visibleGuides())
    return res.status(200).setHeader('Content-Type', 'application/xml; charset=utf-8').send(xml)
  } catch (error) {
    console.error('Sitemap rendering failed:', error)
    return res.status(503).send('Sitemap is temporarily unavailable.')
  }
}
