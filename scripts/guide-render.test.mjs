import { test } from 'node:test'
import assert from 'node:assert/strict'
import { guideHtml, guideSitemap, visibleGuides } from '../server/guide-render.mjs'
import guideImage from '../api/guide-image.mjs'

const guide = {
  id: 'one', slug: 'example', title: 'A guide', topic: 'At home', summary: 'A short guide',
  introduction: 'The introduction.', tips: [{ title: 'First step', text: 'Start here.' }],
  note: '', checklist: ['One item'], image: '/images/test.svg', image_alt: 'An example',
  share_image: '/images/test.png', month: 'January 2027', position: 0, visible: true,
}

test('search HTML and sitemap exclude hidden guides', () => {
  const hidden = { ...guide, id: 'two', slug: 'hidden-draft', title: 'Private draft', visible: false }
  const html = guideHtml([guide, hidden], '')
  assert.match(html, /A guide/)
  assert.doesNotMatch(html, /Private draft|hidden-draft/)
  assert.equal(guideHtml([guide, hidden], 'hidden-draft'), null)
  const sitemap = guideSitemap([guide, hidden])
  assert.match(sitemap, /\/blog\/example/)
  assert.doesNotMatch(sitemap, /hidden-draft/)
})

test('guide HTML escapes content and includes its PNG share image', () => {
  const html = guideHtml([{ ...guide, title: '<script>not markup</script>' }], 'example')
  assert.match(html, /&lt;script&gt;not markup&lt;\/script&gt;/)
  assert.doesNotMatch(html, /<script>not markup<\/script>/)
  assert.match(html, /og:image" content="https:\/\/www\.spectrumpathways\.com\.au\/images\/test\.png/)
  assert.match(html, /1 min read/)
})

test('server filters hidden rows and fails closed on backend errors', async () => {
  const previous = { fetch: globalThis.fetch, url: process.env.VITE_SUPABASE_URL, key: process.env.VITE_SUPABASE_ANON_KEY }
  process.env.VITE_SUPABASE_URL = 'https://example.invalid'
  process.env.VITE_SUPABASE_ANON_KEY = 'test'
  try {
    globalThis.fetch = async () => ({ ok: true, json: async () => [guide, { ...guide, visible: false }] })
    assert.equal((await visibleGuides()).length, 1)
    globalThis.fetch = async () => ({ ok: false, status: 500 })
    await assert.rejects(visibleGuides(), /HTTP 500/)
  } finally {
    globalThis.fetch = previous.fetch
    if (previous.url === undefined) delete process.env.VITE_SUPABASE_URL
    else process.env.VITE_SUPABASE_URL = previous.url
    if (previous.key === undefined) delete process.env.VITE_SUPABASE_ANON_KEY
    else process.env.VITE_SUPABASE_ANON_KEY = previous.key
  }
})

test('uploaded share pictures are served only for visible guides', async () => {
  const previous = { fetch: globalThis.fetch, url: process.env.VITE_SUPABASE_URL, key: process.env.VITE_SUPABASE_ANON_KEY }
  process.env.VITE_SUPABASE_URL = 'https://example.invalid'
  process.env.VITE_SUPABASE_ANON_KEY = 'test'
  const res = () => ({
    code: 0, headers: {}, body: null,
    status(code) { this.code = code; return this },
    setHeader(name, value) { this.headers[name] = value; return this },
    send(body) { this.body = body; return this },
  })
  try {
    const image = `data:image/png;base64,${Buffer.from('png').toString('base64')}`
    globalThis.fetch = async () => ({ ok: true, json: async () => [{ image, visible: false }] })
    const hidden = res()
    await guideImage({ query: { slug: 'example' } }, hidden)
    assert.equal(hidden.code, 404)
    globalThis.fetch = async () => ({ ok: true, json: async () => [{ image, visible: true }] })
    const published = res()
    await guideImage({ query: { slug: 'example' } }, published)
    assert.equal(published.code, 200)
    assert.equal(published.headers['Content-Type'], 'image/png')
    assert.equal(published.headers['Cache-Control'], 'no-store')
    assert.equal(published.body.toString(), 'png')
  } finally {
    globalThis.fetch = previous.fetch
    if (previous.url === undefined) delete process.env.VITE_SUPABASE_URL
    else process.env.VITE_SUPABASE_URL = previous.url
    if (previous.key === undefined) delete process.env.VITE_SUPABASE_ANON_KEY
    else process.env.VITE_SUPABASE_ANON_KEY = previous.key
  }
})
