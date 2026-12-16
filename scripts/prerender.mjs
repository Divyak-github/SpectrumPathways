// After `vite build`: write static HTML for every route (title, meta, canonical,
// og:image and readable content inside #root) so crawlers and link previews work.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'

const config = readFileSync('src/config.ts', 'utf8')
const pick = (k) => config.match(new RegExp(`${k}:\\s*'([^']*)'`))[1]
const SITE_URL = pick('url'), NAME = pick('name'), CITY = pick('city'), DESC = pick('description')

const services = JSON.parse(readFileSync('src/content.json', 'utf8'))
const template = readFileSync('dist/index.html', 'utf8')
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')

const imageFor = (rel) => (rel && existsSync(`public${rel}`) ? `${SITE_URL}${rel}` : null)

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

// Home page (overwrites dist/index.html with the same app shell plus static content)
const homeBody = `<article><h1>Support that helps your child grow at their own pace.</h1><p>${esc(DESC)}</p><ul>${services.map((s) => `<li><a href="/${s.slug}">${esc(s.nav)}</a></li>`).join('')}</ul></article>`
writeFileSync('dist/index.html', render({
  path: '/', title: `${NAME} | Child therapy in ${CITY}`, description: DESC,
  image: imageFor('/images/hero.jpg') ?? imageFor('/images/og-default.jpg'), body: homeBody,
}))

const urls = ['', '/intake-form', ...services.map((s) => `/${s.slug}`)]
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE_URL}${u}</loc></url>`).join('\n')}\n</urlset>\n`)
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${SITE_URL}/sitemap.xml\n`)
console.log(`Prerendered ${services.length + 2} routes`)
