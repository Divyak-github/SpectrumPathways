export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  const slug = typeof req.query.slug === 'string' ? req.query.slug : ''
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return res.status(404).send('Picture not found')
  const url = process.env.VITE_SUPABASE_URL, key = process.env.VITE_SUPABASE_ANON_KEY
  if (!url || !key) return res.status(503).send('Pictures are temporarily unavailable')
  try {
    const response = await fetch(`${url}/rest/v1/parent_guides?select=image,visible&visible=eq.true&slug=eq.${encodeURIComponent(slug)}`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const rows = await response.json()
    const image = Array.isArray(rows) ? rows.find((row) => row.visible === true)?.image : null
    if (typeof image !== 'string' || !image.startsWith('data:image/png;base64,')) return res.status(404).send('Picture not found')
    return res.status(200).setHeader('Content-Type', 'image/png').send(Buffer.from(image.slice('data:image/png;base64,'.length), 'base64'))
  } catch (error) {
    console.error('Guide picture rendering failed:', error)
    return res.status(503).send('Pictures are temporarily unavailable')
  }
}
