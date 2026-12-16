// After `vite build`: write dist/<slug>/index.html for every route with
// page-specific <title>, meta tags, canonical, and static content inside #root,
// so crawlers see real HTML before React hydrates.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'

const services = JSON.parse(readFileSync('src/content.json', 'utf8'))
const SITE_URL = readFileSync('src/config.ts', 'utf8').match(/url:\s*'([^']+)'/)[1]
const template = readFileSync('dist/index.html', 'utf8')
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')

for (const s of services) {
  const url = `${SITE_URL}/${s.slug}`
  const head = [
    `<meta name="description" content="${esc(s.description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:title" content="${esc(s.title)}" />`,
    `<meta property="og:description" content="${esc(s.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
  ].join('\n    ')
  const body = `<article><h1>${esc(s.h1)}</h1><p>${esc(s.intro)}</p><ul>${s.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></article>`
  const html = template
    .replace(/<title>.*?<\/title>/, `<title>${esc(s.title)}</title>`)
    .replace('</head>', `    ${head}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`)
  mkdirSync(`dist/${s.slug}`, { recursive: true })
  writeFileSync(`dist/${s.slug}/index.html`, html)
}
const urls = ['', ...services.map((s) => `/${s.slug}`)]
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE_URL}${u}</loc></url>`).join('\n')}\n</urlset>\n`)
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${SITE_URL}/sitemap.xml\n`)
console.log(`Prerendered ${services.length} routes`)
