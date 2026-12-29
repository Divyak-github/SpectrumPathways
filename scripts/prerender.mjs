// After `vite build`: write static HTML for every route (title, meta, canonical,
// og:image and readable content inside #root) so crawlers and link previews work.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'

const config = readFileSync('src/config.ts', 'utf8')
const pick = (k) => config.match(new RegExp(`${k}:\\s*'([^']*)'`))[1]

// Saved admin edits are read at build time so titles, descriptions and headings in the static HTML match the site.
// Falls back to the built-in defaults if Supabase is unreachable.
async function loadOverrides() {
  const url = process.env.VITE_SUPABASE_URL, key = process.env.VITE_SUPABASE_ANON_KEY
  if (!url || !key) return {}
  try {
    const res = await fetch(`${url}/rest/v1/site_content?select=key,value`, { headers: { apikey: key, Authorization: `Bearer ${key}` } })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return Object.fromEntries((await res.json()).map((r) => [r.key, r.value]))
  } catch (e) {
    console.warn('Could not load saved site content, using defaults:', e.message)
    return {}
  }
}
const ov = await loadOverrides()
const str = (d, v) => (typeof v === 'string' && v.trim() ? v.trim() : d)
const arr = (d, v) => { const a = Array.isArray(v) ? v.filter((x) => typeof x === 'string' && x.trim()).map((x) => x.trim()) : []; return a.length ? a : d }
const img = (d, v) => (typeof v === 'string' && (v.startsWith('/images/') || v.startsWith('https://')) ? v : d)

const SITE_URL = pick('url'), NAME = pick('name')
const CITY = str(pick('city'), ov.site?.city), DESC = str(pick('description'), ov.site?.description)
const HOME_HEADLINE = str('Support that helps your child grow at their own pace.', ov.home?.headline)
const HOME_IMAGE = img('/images/hero.jpg', ov.home?.heroImage)

const RESERVED = ['admin', 'about', 'intake-form', 'privacy', 'contact', 'callback', 'assets', 'images', 'api', 'login', 'sitemap', 'robots']
const slugOk = (v) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v) && v.length <= 60 && !RESERVED.includes(v)
const hex = (d, v) => (typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v) ? v : d)
const SERVICE_ACCENTS = ['#006553', '#00937E', '#7BBC86', '#F49401']
const accent = (d, v) => {
  const color = hex(d, v).toUpperCase()
  return SERVICE_ACCENTS.includes(color) ? color : '#00937E'
}
function buildServices(raw) {
  const baseList = JSON.parse(readFileSync('src/content.json', 'utf8'))
  if (Array.isArray(raw)) {
    const seen = new Set(), out = []
    for (const x of raw) {
      const slug = typeof x?.slug === 'string' ? x.slug : '', nav = str('', x?.nav)
      if (!slugOk(slug) || seen.has(slug) || !nav) continue
      seen.add(slug)
      out.push({ slug, nav, title: str(`${nav} | ${NAME}`, x.title), description: str('', x.description), h1: str(nav, x.h1),
        intro: str('', x.intro), points: arr([], x.points), image: img('', x.image), accent: accent('#00937E', x.accent), visible: x.visible !== false })
    }
    if (out.length) return out
  }
  const map = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
  return baseList.map((b) => {
    const x = map[b.slug] ?? {}
    return { ...b, nav: str(b.nav, x.nav), title: str(b.title, x.title), description: str(b.description, x.description),
      h1: str(b.h1, x.h1), intro: str(b.intro, x.intro), points: arr(b.points, x.points), image: img(b.image, x.image), accent: accent(b.accent, x.accent), visible: true }
  })
}
const services = buildServices(ov.services).filter((x) => x.visible)
const template = readFileSync('dist/index.html', 'utf8')
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')

const imageFor = (rel) => (rel && rel.startsWith('https://') ? rel : rel && existsSync(`public${rel}`) ? `${SITE_URL}${rel}` : null)

function render({ path, title, description, image, body }) {
  const url = `${SITE_URL}${path}`
  const tags = [
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(NAME)}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}" />`,
  ]
  if (image) tags.push(`<meta property="og:image" content="${image}" />`)
  return template
    .replace(/<title>.*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace('</head>', `    ${tags.join('\n    ')}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`)
}

// Service pages
for (const s of services) {
  const body = `<article><h1>${esc(s.h1)}</h1><p>${esc(s.intro)}</p><ul>${s.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></article>`
  const html = render({
    path: `/${s.slug}`, title: s.title, description: s.description,
    image: imageFor(s.image) ?? imageFor('/images/og-default.jpg'), body,
  })
  mkdirSync(`dist/${s.slug}`, { recursive: true })
  writeFileSync(`dist/${s.slug}/index.html`, html)
}

// Intake form page
{
  const title = `Intake Form | ${NAME}`
  const description = `Start with ${NAME}: complete our online intake and referral form for your child.`
  const body = `<article><h1>Intake form</h1><p>${esc(description)}</p></article>`
  mkdirSync('dist/intake-form', { recursive: true })
  writeFileSync('dist/intake-form/index.html', render({ path: '/intake-form', title, description, image: imageFor('/images/og-default.jpg'), body }))
}

// About page
{
  const title = `About | ${NAME}`
  const description = `Learn how ${NAME} began and the values that guide our support for families.`
  const body = `<article><h1>Started by a parent who needed it too</h1><p>Learn how ${esc(NAME)} began and the values that guide our support for families.</p></article>`
  mkdirSync('dist/about', { recursive: true })
  writeFileSync('dist/about/index.html', render({ path: '/about', title, description, image: imageFor('/images/og-default.jpg'), body }))
}

// Privacy page
{
  const title = `Privacy Policy | ${NAME}`
  const description = `How ${NAME} collects, uses and protects personal and health information.`
  mkdirSync('dist/privacy', { recursive: true })
  writeFileSync('dist/privacy/index.html', render({ path: '/privacy', title, description, image: imageFor('/images/og-default.jpg'), body: `<article><h1>Privacy policy</h1><p>${esc(description)}</p></article>` }))
}

// Contact page
{
  const title = `Contact | ${NAME}`
  const description = `Contact ${NAME} by phone, email or WhatsApp, or send us an enquiry.`
  mkdirSync('dist/contact', { recursive: true })
  writeFileSync('dist/contact/index.html', render({ path: '/contact', title, description, image: imageFor('/images/og-default.jpg'), body: `<article><h1>Contact us</h1><p>${esc(description)}</p></article>` }))
}

// Callback request page
{
  const title = `Request a call back | ${NAME}`
  const description = `Tell ${NAME} a little about your child and request a call back.`
  const body = `<article><h1>Request a call back</h1><p>${esc(description)}</p></article>`
  mkdirSync('dist/callback', { recursive: true })
  writeFileSync('dist/callback/index.html', render({ path: '/callback', title, description, image: imageFor('/images/og-default.jpg'), body }))
}

// Home page (overwrites dist/index.html with the same app shell plus static content)
const homeBody = `<article><h1>${esc(HOME_HEADLINE)}</h1><p>${esc(DESC)}</p><ul>${services.map((s) => `<li><a href="/${s.slug}">${esc(s.nav)}</a></li>`).join('')}</ul></article>`
writeFileSync('dist/index.html', render({
  path: '/', title: `${NAME} | Child therapy in ${CITY}`, description: DESC,
  image: imageFor(HOME_IMAGE) ?? imageFor('/images/og-default.jpg'), body: homeBody,
}))

const urls = ['', '/about', '/intake-form', '/privacy', '/contact', '/callback', ...services.map((s) => `/${s.slug}`)]
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE_URL}${u}</loc></url>`).join('\n')}\n</urlset>\n`)
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${SITE_URL}/sitemap.xml\n`)
console.log(`Prerendered ${services.length + 5} routes`)
