import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const site = 'https://www.spectrumpathways.com.au'
const esc = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
const asset = (path) => typeof path === 'string' && path.startsWith('https://') ? path : `${site}${path || '/images/og-default.jpg'}`

export async function visibleGuides() {
  const url = process.env.VITE_SUPABASE_URL, key = process.env.VITE_SUPABASE_ANON_KEY
  if (!url || !key) throw new Error('Parent guides are not configured')
  const response = await fetch(`${url}/rest/v1/parent_guides?select=*&visible=eq.true&order=position.asc,slug.asc`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  })
  if (!response.ok) throw new Error(`Could not load parent guides (HTTP ${response.status})`)
  const rows = await response.json()
  if (!Array.isArray(rows)) throw new Error('Invalid parent guides response')
  return rows.filter((guide) => guide.visible === true)
}

function card(guide) {
  return `<li><a href="/blog/${esc(guide.slug)}">${esc(guide.title)}</a> — ${esc(guide.summary)}</li>`
}

export function guideHtml(guides, slug) {
  guides = guides.filter((item) => item.visible === true)
  const guide = slug ? guides.find((item) => item.slug === slug) : null
  if (slug && !guide) return null
  const title = guide ? `${guide.title} | Spectrum Pathways` : 'Parent guides | Spectrum Pathways'
  const description = guide ? guide.summary : 'Short, simple guides for parents on home, school and the NDIS.'
  const path = guide ? `/blog/${guide.slug}` : '/blog'
  const image = guide ? guide.share_image : '/images/parent-guides-pictures/guides-banner.svg'
  const readTime = guide ? Math.max(1, Math.ceil([guide.title, guide.summary, guide.introduction, guide.note, ...guide.checklist,
    ...guide.tips.flatMap((tip) => [tip.title, tip.text])].join(' ').trim().split(/\s+/).length / 200)) : 0
  const body = guide
    ? `<article><p><a href="/blog">All guides</a></p><h1>${esc(guide.title)}</h1><p>${esc(guide.topic)} · ${readTime} min read · ${esc(guide.month)}</p><img src="${esc(guide.image)}" alt="${esc(guide.image_alt)}"><p>${esc(guide.introduction)}</p><ol>${guide.tips.map((tip) => `<li><h2>${esc(tip.title)}</h2><p>${esc(tip.text)}</p></li>`).join('')}</ol>${guide.note ? `<aside>${esc(guide.note)}</aside>` : ''}<h2>Keep this handy</h2><ul>${guide.checklist.map((item) => `<li>${esc(item)}</li>`).join('')}</ul><p>This guide is general information. It doesn't replace advice from your child's doctor or therapist.</p></article>`
    : `<article><h1>Good reads for busy parents</h1><p>Short, simple guides for home, school and the NDIS. Most take less time than a cup of tea.</p><ul>${guides.map(card).join('')}</ul></article>`
  const tags = [
    `<meta name="description" content="${esc(description)}">`,
    `<link rel="canonical" href="${site}${esc(path)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(description)}">`,
    `<meta property="og:url" content="${site}${esc(path)}">`,
    `<meta property="og:image" content="${esc(asset(image))}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
  ].join('\n')
  const template = readFileSync(join(process.cwd(), 'dist', 'blog-shell.html'), 'utf8')
  return template.replace(/<title>.*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace('</head>', `${tags}\n</head>`)
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`)
}

export function guideSitemap(guides) {
  const base = readFileSync(join(process.cwd(), 'dist', 'sitemap-base.xml'), 'utf8')
  return base.replace('</urlset>', `  <url><loc>${site}/blog</loc></url>\n${guides.filter((guide) => guide.visible === true).map((guide) => `  <url><loc>${site}/blog/${esc(guide.slug)}</loc></url>`).join('\n')}\n</urlset>`)
}
