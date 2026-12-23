import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { SITE } from '../config'
import base from '../content.json'
import { supabase } from './supabase'
import { waLinkFor } from './whatsapp'

export type Service = {
  slug: string; nav: string; title: string; description: string; h1: string; intro: string
  points: string[]; image: string; imageAlt: string; accent: string; visible: boolean
}

export const HOME_DEFAULTS = {
  headline: 'Support that helps your child grow at their own pace.',
  subline: 'Replace this with a sentence about your approach and who you work with.',
  heroImage: '/images/hero.jpg',
  heroAlt: 'A child playing at Spectrum Pathways',
  aboutHeading: 'About us',
  aboutBody: 'Tell families about your centre, your team and your approach.',
  aboutImage: '',
  aboutAlt: '',
}
export const FOOTER_DEFAULTS = {
  ctaHeadline: "Your child's journey starts here",
  ctaText: 'Message us, or complete the intake form and we will be in touch.',
}

type Raw = Record<string, any>
export type Overrides = { site?: Raw; home?: Raw; footer?: Raw; layout?: Raw; brand?: Raw; services?: unknown }

// Accept only well-formed values, otherwise fall back to the built-in default
const str = (d: string, v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : d)
const lines = (d: string[], v: unknown) => {
  const a = Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x.trim() !== '').map((x) => x.trim()) : []
  return a.length ? a : d
}
const safeImg = (d: string, v: unknown) =>
  typeof v === 'string' && (v.startsWith('/images/') || v.startsWith('https://')) ? v : d
const safeUrl = (v: unknown) => (typeof v === 'string' && v.startsWith('https://') ? v : '')
const digits = (d: string, v: unknown) => {
  const x = typeof v === 'string' ? v.replace(/\D/g, '') : ''
  return x.length >= 8 ? x : d
}

// ---- services: an ordered list the admin can add to, reorder, hide and remove ----
export const RESERVED_SLUGS = ['admin', 'intake-form', 'privacy', 'contact', 'assets', 'images', 'api', 'login', 'sitemap', 'robots']
export const slugOk = (s: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s) && s.length <= 60 && !RESERVED_SLUGS.includes(s)
export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60)
const hex = (d: string, v: unknown) => (typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v) ? v : d)

function fromBase(map: Record<string, Raw>): Service[] {
  return base.map((b) => {
    const x = map[b.slug] ?? {}
    return {
      ...b,
      nav: str(b.nav, x.nav), title: str(b.title, x.title), description: str(b.description, x.description),
      h1: str(b.h1, x.h1), intro: str(b.intro, x.intro), points: lines(b.points, x.points),
      image: safeImg(b.image, x.image), imageAlt: str(b.imageAlt, x.imageAlt), accent: hex(b.accent, x.accent), visible: true,
    }
  })
}

function mergeServices(raw: unknown): Service[] {
  if (Array.isArray(raw)) {
    const seen = new Set<string>()
    const out: Service[] = []
    for (const x of raw as Raw[]) {
      const slug = typeof x?.slug === 'string' ? x.slug : ''
      const nav = str('', x?.nav)
      if (!slugOk(slug) || seen.has(slug) || !nav) continue
      seen.add(slug)
      out.push({
        slug, nav,
        title: str(`${nav} | ${SITE.name}`, x.title), description: str('', x.description),
        h1: str(nav, x.h1), intro: str('', x.intro), points: lines([], x.points),
        image: safeImg('', x.image), imageAlt: str('', x.imageAlt),
        accent: hex('#0e7490', x.accent), visible: x.visible !== false,
      })
    }
    return out.length ? out : fromBase({})
  }
  return fromBase(raw && typeof raw === 'object' ? (raw as Record<string, Raw>) : {})
}

// ---- page layout: section order, visibility and a few display options ----
const HOME_SECTIONS: readonly string[] = ['hero', 'about', 'services']
const SERVICE_SECTIONS: readonly string[] = ['points', 'enquiry', 'others']
const mergeOrder = (def: readonly string[], v: unknown) => {
  const given = Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && def.includes(x)) : []
  const uniq = [...new Set(given)]
  return [...uniq, ...def.filter((x) => !uniq.includes(x))]
}
const mergeHidden = (def: string[], valid: readonly string[], v: unknown, locked: string[] = []) =>
  (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && valid.includes(x)) : def).filter((x) => !locked.includes(x))
const oneOf = <T,>(d: T, allowed: readonly T[], v: unknown): T => (allowed.includes(v as T) ? (v as T) : d)
const bool = (d: boolean, v: unknown) => (typeof v === 'boolean' ? v : d)

function mergeLayout(l: Raw = {}) {
  return {
    home: {
      order: mergeOrder(HOME_SECTIONS, l.home?.order),
      hidden: mergeHidden(['about'], HOME_SECTIONS, l.home?.hidden, ['hero']),
      heroImage: oneOf<'right' | 'left' | 'none'>('right', ['right', 'left', 'none'], l.home?.heroImage),
      serviceColumns: oneOf<2 | 3>(2, [2, 3], l.home?.serviceColumns),
    },
    servicePage: {
      order: mergeOrder(SERVICE_SECTIONS, l.servicePage?.order),
      hidden: mergeHidden([], SERVICE_SECTIONS, l.servicePage?.hidden),
      pointColumns: oneOf<1 | 2>(2, [1, 2], l.servicePage?.pointColumns),
      banner: bool(true, l.servicePage?.banner),
    },
    header: { topBar: bool(true, l.header?.topBar), intakeButton: bool(true, l.header?.intakeButton) },
    footer: { ctaBand: bool(true, l.footer?.ctaBand) },
  }
}

export const BRAND_DEFAULTS = { logo: '', logoLight: '', logoSize: 'medium' as 'small' | 'medium' | 'large', showName: true, tagline: "Every Child's Journey Matters"  }

export function mergeContent(o: Overrides = {}) {
  const s = o.site ?? {}
  const site = {
    ...SITE,
    whatsapp: digits(SITE.whatsapp, s.whatsapp),
    phone: str(SITE.phone, s.phone),
    email: str(SITE.email, s.email),
    address: str(SITE.address, s.address),
    abn: str(SITE.abn, s.abn),
    city: str(SITE.city, s.city),
    description: str(SITE.description, s.description),
    hours: lines(SITE.hours, s.hours),
    social: s.social ? { facebook: safeUrl(s.social.facebook), instagram: safeUrl(s.social.instagram) } : SITE.social,
  }
  const h = o.home ?? {}
  const home = {
    headline: str(HOME_DEFAULTS.headline, h.headline),
    subline: str(HOME_DEFAULTS.subline, h.subline),
    heroImage: safeImg(HOME_DEFAULTS.heroImage, h.heroImage),
    heroAlt: str(HOME_DEFAULTS.heroAlt, h.heroAlt),
    aboutHeading: str(HOME_DEFAULTS.aboutHeading, h.aboutHeading),
    aboutBody: str(HOME_DEFAULTS.aboutBody, h.aboutBody),
    aboutImage: safeImg('', h.aboutImage),
    aboutAlt: str('', h.aboutAlt),
  }
  const f = o.footer ?? {}
  const footer = {
    ctaHeadline: str(FOOTER_DEFAULTS.ctaHeadline, f.ctaHeadline),
    ctaText: str(FOOTER_DEFAULTS.ctaText, f.ctaText),
  }
  const b = o.brand ?? {}
  const brand = {
    logo: safeImg('', b.logo),
    logoLight: safeImg('', b.logoLight),
    logoSize: oneOf<'small' | 'medium' | 'large'>('medium', ['small', 'medium', 'large'], b.logoSize),
    showName: bool(true, b.showName),
    // an empty string is allowed here: it hides the tagline
    tagline: typeof b.tagline === 'string' ? b.tagline.trim().slice(0, 80) : BRAND_DEFAULTS.tagline,
  }
  const allServices = mergeServices(o.services)
  const layout = mergeLayout(o.layout)
  return { site, home, footer, layout, brand, services: allServices.filter((x) => x.visible), allServices }
}
export type SiteContent = ReturnType<typeof mergeContent>

// Public content is cached in the browser so returning visitors see edits without a flash of defaults
const CACHE = 'sp-content-v1'
const readCache = (): Overrides | undefined => {
  try { const v = localStorage.getItem(CACHE); return v ? JSON.parse(v) : undefined } catch { return undefined }
}

export async function fetchOverrides(): Promise<Overrides> {
  if (!supabase) return {}
  const { data, error } = await supabase.from('site_content').select('key,value')
  if (error) throw error
  const o = Object.fromEntries((data ?? []).map((r: any) => [r.key, r.value])) as Overrides
  try { localStorage.setItem(CACHE, JSON.stringify(o)) } catch { /* storage unavailable */ }
  return o
}

export function useContentQuery() {
  const q = useQuery({
    queryKey: ['site-content'],
    queryFn: fetchOverrides,
    staleTime: 60_000,
    retry: 1,
    initialData: () => readCache(),
    initialDataUpdatedAt: 0,
  })
  const content = useMemo(() => mergeContent(q.data ?? {}), [q.data])
  return { content, isFetched: q.isFetched, isError: q.isError }
}

export const useContent = () => useContentQuery().content

export function useWaLink() {
  const { site } = useContent()
  return (msg?: string) => waLinkFor(site.whatsapp, msg)
}

// ---- admin helpers ----
export async function saveSection(key: string, value: unknown, userId?: string) {
  if (!supabase) throw new Error('Supabase is not configured')
  const { error } = await supabase.from('site_content').upsert({ key, value, updated_at: new Date().toISOString(), updated_by: userId ?? null })
  if (error) throw error
}

export async function resetSection(key: string) {
  if (!supabase) throw new Error('Supabase is not configured')
  const { error } = await supabase.from('site_content').delete().eq('key', key)
  if (error) throw error
}

export async function publishSite(): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured')
  const { data, error } = await supabase.functions.invoke('publish-site')
  if (error) {
    let msg = error.message
    try { const body = await (error as any).context?.json?.(); if (body?.error) msg = body.error } catch { /* keep generic message */ }
    throw new Error(msg)
  }
  if (data?.error) throw new Error(data.error)
}

// Logos keep their transparent background: resized to max 800px wide and saved as PNG (photos use JPEG above)
export async function uploadLogo(file: File, folder: string): Promise<string> {
  if (!supabase) throw new Error('Supabase is not configured')
  if (!['image/png', 'image/webp', 'image/jpeg'].includes(file.type)) throw new Error('Please use a PNG, WebP or JPG logo')
  if (file.size > 15 * 1024 * 1024) throw new Error('That image is too large (15 MB maximum)')
  const bmp = await createImageBitmap(file)
  const scale = Math.min(1, 800 / bmp.width)
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * scale)
  c.height = Math.round(bmp.height * scale)
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height)
  const blob: Blob = await new Promise((res, rej) => c.toBlob((x) => (x ? res(x) : rej(new Error('Could not process the image'))), 'image/png'))
  const path = `${folder}-${Date.now()}.png`
  const { error } = await supabase.storage.from('site-images').upload(path, blob, { contentType: 'image/png', cacheControl: '31536000' })
  if (error) throw error
  return supabase.storage.from('site-images').getPublicUrl(path).data.publicUrl
}

// Resize to max 1600px wide and re-encode as JPEG: keeps pages fast and strips photo metadata such as GPS location
async function shrink(file: File, maxW = 1600): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const scale = Math.min(1, maxW / bmp.width)
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * scale)
  c.height = Math.round(bmp.height * scale)
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, c.width, c.height)
  ctx.drawImage(bmp, 0, 0, c.width, c.height)
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('Could not process the image'))), 'image/jpeg', 0.82))
}

export async function uploadImage(file: File, folder: string): Promise<string> {
  if (!supabase) throw new Error('Supabase is not configured')
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Please use a JPG, PNG or WebP image')
  if (file.size > 15 * 1024 * 1024) throw new Error('That image is too large (15 MB maximum)')
  const blob = await shrink(file)
  const path = `${folder}-${Date.now()}.jpg`
  const { error } = await supabase.storage.from('site-images').upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000' })
  if (error) throw error
  return supabase.storage.from('site-images').getPublicUrl(path).data.publicUrl
}
