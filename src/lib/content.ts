import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { SITE } from '../config'
import base from '../content.json'
import careers from '../careers.json'
import { DEFAULT_WHATSAPP_MESSAGE, waLinkFor } from './whatsapp'

export type ServiceTextCard = { title: string; text: string }
export type ServicePictureCard = ServiceTextCard & { image: string }
export type ServiceFaq = { question: string; answer: string }
export const SERVICE_PLACES_TITLE = 'Where those skills are used'
export const SERVICE_PLACES: ServicePictureCard[] = [
  { image: '/images/home.svg', title: 'At home', text: 'Mornings, meals, bath time and bedtime.' },
  { image: '/images/school.svg', title: 'At school', text: 'Classroom tasks, the playground and moving between activities.' },
  { image: '/images/plan.svg', title: 'At our centre', text: 'Goals that are clear, useful and reviewed with you.' },
]
export type Service = {
  slug: string; nav: string; title: string; description: string; h1: string; intro: string
  points: string[]; image: string; imageAlt: string; accent: string; visible: boolean
  reassurance: string; trust: string[]; helpTitle: string; helpIntro: string; help: string[]
  benefitsTitle: string; benefits: ServiceTextCard[]
  stepsTitle: string; steps: ServiceTextCard[]; faqsTitle: string; faqs: ServiceFaq[]
}

export const HOME_DEFAULTS = {
  headline: 'Every child’s journey matters',
  subline: 'Guidance for parents and therapy for children with autism, developmental delay and other disabilities. We are based in Melbourne’s south-east.',
  heroImage: '/images/spectrum-pathways-hero-rounded-hills.svg',
  heroAlt: 'An adult and child seen from behind, walking hand in hand.',
  faqs: [
    { question: 'Do I need a referral?', answer: 'No referral is required to contact us. We can help you understand your options and next steps.' },
    { question: 'Can support be adapted for my child?', answer: 'Yes. Sessions are shaped around your child’s needs, strengths, comfort and goals.' },
    { question: 'Do you support NDIS families?', answer: 'We can discuss your plan and help you understand how the available support may fit.' },
  ] satisfies ServiceFaq[],
}
export const FOOTER_DEFAULTS = {
  ctaHeadline: "Your child's journey starts here",
  ctaText: 'Message us, or complete the intake form and we will be in touch.',
  firstNationsAcknowledgement: "We acknowledge the Bunurong People, the Traditional Owners of the land where we're based. We pay our respects to their Elders, past and present, and to all Aboriginal and Torres Strait Islander peoples.",
}

export type PrivacyContent = {
  effectiveDate: string
  overseasCountries: string
  email: string
  phone: string
  postalAddress: string
}
export const PRIVACY_DEFAULTS: PrivacyContent = {
  effectiveDate: '',
  overseasCountries: '',
  email: '',
  phone: '',
  postalAddress: '',
}

export type CallbackContent = {
  fundingQuestion: string; fundingOptions: string[]
  serviceQuestion: string; serviceOptions: string[]
  ageQuestion: string; ageOptions: string[]
  nameLabel: string; phoneLabel: string; emailLabel: string; suburbLabel: string
  callTimeQuestion: string; callTimeOptions: string[]
}
export const CALLBACK_DEFAULTS: CallbackContent = {
  serviceQuestion: 'What would you like help with?',
  serviceOptions: ['Speech pathology', 'Occupational therapy', 'Sensory gym', 'Functional nutrition', 'More than one', 'Not sure yet'],
  ageQuestion: 'How old is your child?',
  ageOptions: ['Under 3', '3 to 5', '6 to 8', '9 to 12', '13 or over'],
  fundingQuestion: 'How will you pay for support?',
  fundingOptions: ['Self-managed NDIS', 'Plan-managed NDIS', 'Applying for the NDIS', 'Private, or not sure'],
  nameLabel: 'Your name',
  phoneLabel: 'Mobile number',
  emailLabel: 'Email (if you like)',
  suburbLabel: 'Suburb',
  callTimeQuestion: 'When should we call?',
  callTimeOptions: ['Morning', 'Afternoon', 'Anytime'],
}

type Raw = Record<string, any>
export type Overrides = { site?: Raw; home?: Raw; footer?: Raw; layout?: Raw; brand?: Raw; callback?: Raw; privacy?: Raw; services?: unknown }

// Accept only well-formed values, otherwise fall back to the built-in default
const str = (d: string, v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : d)
const lines = (d: string[], v: unknown) => {
  const a = Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x.trim() !== '').map((x) => x.trim()) : []
  return a.length ? a : d
}
const optionalText = (d: string, v: unknown) => (typeof v === 'string' ? v.trim() : d)
const optionalLines = (d: string[], v: unknown) =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x.trim() !== '').map((x) => x.trim()) : d
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const textCards = (d: ServiceTextCard[], v: unknown): ServiceTextCard[] =>
  Array.isArray(v) ? v.filter(isRecord).map((x) => ({
    title: optionalText('', x.title),
    text: optionalText('', x.text),
  })) : d
const serviceFaqs = (d: ServiceFaq[], v: unknown): ServiceFaq[] =>
  Array.isArray(v) ? v.filter(isRecord).map((x) => ({
    question: optionalText('', x.question),
    answer: optionalText('', x.answer),
  })) : d
const safeImg = (d: string, v: unknown) =>
  typeof v === 'string' && (v.startsWith('/images/') || v.startsWith('https://')) ? v : d
const safeUrl = (v: unknown) => (typeof v === 'string' && v.startsWith('https://') ? v : '')
const digits = (d: string, v: unknown) => {
  const x = typeof v === 'string' ? v.replace(/\D/g, '') : ''
  return x.length >= 8 ? x : d
}

// ---- services: an ordered list the admin can add to, reorder, hide and remove ----
export const RESERVED_SLUGS = ['admin', 'about', 'blog', 'careers', 'family-guidance', 'intake-form', 'privacy', 'contact', 'callback', 'face-massage', 'assets', 'images', 'api', 'login', 'sitemap', 'robots']
const REMOVED_SERVICE_SLUGS = new Set(['face-massage'])
export const SERVICE_DEFAULTS_VERSION = 3
export const slugOk = (s: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s) && s.length <= 60 && !RESERVED_SLUGS.includes(s)
export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60)
const hex = (d: string, v: unknown) => (typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v) ? v : d)
const SERVICE_ACCENTS = ['#006553', '#00937E', '#7BBC86', '#F49401']
const accent = (d: string, v: unknown) => {
  const color = hex(d, v).toUpperCase()
  return SERVICE_ACCENTS.includes(color) ? color : '#00937E'
}

function fromBase(map: Record<string, Raw>): Service[] {
  return base.filter((b) => !REMOVED_SERVICE_SLUGS.has(b.slug)).map((b) => {
    const saved = map[b.slug] ?? {}
    const x = b.slug === 'functional-nutrition' && saved.serviceDefaultsVersion !== SERVICE_DEFAULTS_VERSION
      ? {}
      : saved
    const defaults = b as Raw
    return {
      ...b,
      nav: str(b.nav, x.nav), title: str(b.title, x.title), description: str(b.description, x.description),
      h1: str(b.h1, x.h1), intro: str(b.intro, x.intro), points: lines(b.points, x.points),
      image: safeImg(b.image, x.image), imageAlt: str(b.imageAlt, x.imageAlt), accent: accent(b.accent, x.accent), visible: true,
      reassurance: optionalText(optionalText('', defaults.reassurance), x.reassurance),
      trust: optionalLines(optionalLines([], defaults.trust), x.trust),
      helpTitle: optionalText(optionalText('', defaults.helpTitle), x.helpTitle),
      helpIntro: optionalText(optionalText('', defaults.helpIntro), x.helpIntro),
      help: optionalLines(optionalLines([], defaults.help), x.help),
      benefitsTitle: optionalText(optionalText('', defaults.benefitsTitle), x.benefitsTitle),
      benefits: textCards(textCards([], defaults.benefits), x.benefits),
      stepsTitle: optionalText(optionalText('', defaults.stepsTitle), x.stepsTitle),
      steps: textCards(textCards([], defaults.steps), x.steps),
      faqsTitle: optionalText(optionalText('', defaults.faqsTitle), x.faqsTitle),
      faqs: serviceFaqs(serviceFaqs([], defaults.faqs), x.faqs),
    }
  })
}

function mergeServices(raw: unknown): Service[] {
  if (Array.isArray(raw)) {
    if (!raw.length) return fromBase({})
    const hasFunctionalNutrition = raw.some((item) =>
      item?.slug === 'functional-nutrition' || (typeof item?.nav === 'string' && item.nav.trim().toLowerCase() === 'functional nutrition'),
    )
    const hasSpeechPathology = raw.some((item) =>
      item?.slug === 'speech-pathology' || (typeof item?.nav === 'string' && item.nav.trim().toLowerCase() === 'speech pathology'),
    )
    const savedServices = [...raw]
    if (!hasFunctionalNutrition) {
      const nutritionService = base.find((service) => service.slug === 'functional-nutrition')
      if (nutritionService) savedServices.push(nutritionService)
    }
    if (!hasSpeechPathology) {
      savedServices.push({
        slug: 'speech-pathology',
        nav: 'Speech pathology',
        image: '/images/speech-pathology.svg',
        imageAlt: 'A speaking mouth above three picture cards',
        visible: true,
      })
    }
    const seen = new Set<string>()
    const out: Service[] = []
    for (const stored of savedServices as Raw[]) {
      const nav = str('', stored?.nav)
      const speechPathology = nav.toLowerCase() === 'speech pathology'
      const slug = speechPathology ? 'speech-pathology' : (typeof stored?.slug === 'string' ? stored.slug : '')
      if (!slugOk(slug) || REMOVED_SERVICE_SLUGS.has(slug) || seen.has(slug) || !nav) continue
      seen.add(slug)
      const defaults = base.find((service) => service.slug === slug) as Raw | undefined
      const x = slug === 'functional-nutrition' && stored.serviceDefaultsVersion !== SERVICE_DEFAULTS_VERSION && defaults
        ? {
            ...defaults,
            slug,
            nav,
            accent: stored.accent,
            visible: stored.visible,
          }
        : stored
      const incomingImage = typeof x?.image === 'string' ? x.image : ''
      const image = incomingImage.startsWith('/images/') && /\.(jpg|jpeg)$/i.test(incomingImage)
        ? incomingImage.replace(/\.(jpg|jpeg)$/i, '.webp')
        : incomingImage
      const imageDefault = defaults?.image ?? (speechPathology ? '/images/speech-pathology.svg' : '')
      const imageAltDefault = defaults?.imageAlt ?? (speechPathology ? 'A speaking mouth above three picture cards' : '')
      out.push({
        slug, nav,
        title: str(defaults?.title ?? (speechPathology ? 'Speech Pathology for Children | Spectrum Pathways' : `${nav} | ${SITE.name}`), x.title),
        description: str(defaults?.description ?? (speechPathology ? 'Speech pathology support to help children understand, communicate and connect.' : ''), x.description),
        h1: str(nav, x.h1), intro: str('', x.intro), points: lines([], x.points),
        image: safeImg(imageDefault, image), imageAlt: str(imageAltDefault, x.imageAlt),
        accent: accent('#00937E', x.accent), visible: x.visible !== false,
        reassurance: optionalText('', x.reassurance), trust: optionalLines([], x.trust),
        helpTitle: optionalText('', x.helpTitle), helpIntro: optionalText('', x.helpIntro), help: optionalLines([], x.help),
        benefitsTitle: optionalText('', x.benefitsTitle), benefits: textCards([], x.benefits),
        stepsTitle: optionalText('', x.stepsTitle), steps: textCards([], x.steps),
        faqsTitle: optionalText('', x.faqsTitle), faqs: serviceFaqs([], x.faqs),
      })
    }
    return out.length ? out : fromBase({})
  }
  return fromBase(raw && typeof raw === 'object' ? (raw as Record<string, Raw>) : {})
}

// ---- page layout: section order, visibility and a few display options ----
const HOME_SECTIONS: readonly string[] = ['hero', 'childNeeds', 'services', 'howItWorks', 'commonQuestions', 'closingCta']
const SERVICE_SECTIONS: readonly string[] = ['points', 'enquiry', 'others']
const HEADER_ITEMS: readonly string[] = ['home', 'about', 'family-guidance', 'services', 'contact', 'intake']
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
      hidden: mergeHidden([], HOME_SECTIONS, l.home?.hidden, ['hero']),
      heroImage: oneOf<'right' | 'left' | 'none'>('right', ['right', 'left', 'none'], l.home?.heroImage),
    },
    servicePage: {
      order: mergeOrder(SERVICE_SECTIONS, l.servicePage?.order),
      hidden: mergeHidden([], SERVICE_SECTIONS, l.servicePage?.hidden),
      banner: bool(true, l.servicePage?.banner),
    },
    careers: {
      hiddenRoles: mergeHidden([], careers.roles.map((role) => role.id), l.careers?.hiddenRoles),
    },
    header: {
      topBar: bool(true, l.header?.topBar),
      intakeButton: bool(true, l.header?.intakeButton),
      navOrder: mergeOrder(HEADER_ITEMS, l.header?.navOrder),
    },
    footer: {
      spectrumBar: bool(true, l.footer?.spectrumBar),
      ctaBand: bool(true, l.footer?.ctaBand),
      services: bool(true, l.footer?.services),
      about: bool(true, l.footer?.about),
      contact: bool(true, l.footer?.contact),
      social: bool(true, l.footer?.social),
      bottomBar: bool(true, l.footer?.bottomBar),
    },
  }
}

export const BRAND_DEFAULTS = { logo: '', logoLight: '', logoSize: 'medium' as 'small' | 'medium' | 'large', showName: true, tagline: "Every Child's Journey Matters"  }

export function mergeContent(o: Overrides = {}) {
  const s = o.site ?? {}
  const site = {
    ...SITE,
    whatsapp: digits(SITE.whatsapp, s.whatsapp),
    whatsappMessage: str(DEFAULT_WHATSAPP_MESSAGE, s.whatsappMessage),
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
  const heroImage = safeImg(HOME_DEFAULTS.heroImage, h.heroImage)
  const savedHeroAlt = str(HOME_DEFAULTS.heroAlt, h.heroAlt)
  const home = {
    headline: str(HOME_DEFAULTS.headline, h.headline),
    subline: str(HOME_DEFAULTS.subline, h.subline),
    heroImage,
    heroAlt: (heroImage === HOME_DEFAULTS.heroImage &&
      savedHeroAlt === 'An adult and child walking together across rolling hills, surrounded by symbols of support.') ||
      (heroImage.endsWith('/hero-1798626112053.png') && savedHeroAlt === 'A child playing at Spectrum Pathways')
      ? HOME_DEFAULTS.heroAlt : savedHeroAlt,
    faqs: serviceFaqs(HOME_DEFAULTS.faqs, h.faqs),
  }
  const f = o.footer ?? {}
  const footer = {
    ctaHeadline: str(FOOTER_DEFAULTS.ctaHeadline, f.ctaHeadline),
    ctaText: str(FOOTER_DEFAULTS.ctaText, f.ctaText),
    firstNationsAcknowledgement: str(FOOTER_DEFAULTS.firstNationsAcknowledgement, f.firstNationsAcknowledgement),
  }
  const cb = o.callback ?? {}
  const hasLegacyCallbackQuestions = 'ndisQuestion' in cb || 'ndisOptions' in cb
  const savedCallback = hasLegacyCallbackQuestions ? {
    ...cb,
    ...CALLBACK_DEFAULTS,
    nameLabel: cb.nameLabel,
    phoneLabel: cb.phoneLabel,
    emailLabel: cb.emailLabel,
    suburbLabel: cb.suburbLabel,
  } : cb
  const callback: CallbackContent = {
    fundingQuestion: str(CALLBACK_DEFAULTS.fundingQuestion, savedCallback.fundingQuestion),
    fundingOptions: lines(CALLBACK_DEFAULTS.fundingOptions, savedCallback.fundingOptions),
    serviceQuestion: str(CALLBACK_DEFAULTS.serviceQuestion, savedCallback.serviceQuestion),
    serviceOptions: lines(CALLBACK_DEFAULTS.serviceOptions, savedCallback.serviceOptions),
    ageQuestion: str(CALLBACK_DEFAULTS.ageQuestion, savedCallback.ageQuestion),
    ageOptions: lines(CALLBACK_DEFAULTS.ageOptions, savedCallback.ageOptions),
    nameLabel: str(CALLBACK_DEFAULTS.nameLabel, savedCallback.nameLabel),
    phoneLabel: str(CALLBACK_DEFAULTS.phoneLabel, savedCallback.phoneLabel),
    emailLabel: str(CALLBACK_DEFAULTS.emailLabel, savedCallback.emailLabel),
    suburbLabel: str(CALLBACK_DEFAULTS.suburbLabel, savedCallback.suburbLabel),
    callTimeQuestion: str(CALLBACK_DEFAULTS.callTimeQuestion, savedCallback.callTimeQuestion),
    callTimeOptions: lines(CALLBACK_DEFAULTS.callTimeOptions, savedCallback.callTimeOptions),
  }
  const p = o.privacy ?? {}
  const privacy: PrivacyContent = {
    effectiveDate: str(PRIVACY_DEFAULTS.effectiveDate, p.effectiveDate),
    overseasCountries: str(PRIVACY_DEFAULTS.overseasCountries, p.overseasCountries),
    email: str(PRIVACY_DEFAULTS.email, p.email),
    phone: str(PRIVACY_DEFAULTS.phone, p.phone),
    postalAddress: str(PRIVACY_DEFAULTS.postalAddress, p.postalAddress),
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
  return { site, home, footer, callback, privacy, layout, brand, services: allServices.filter((x) => x.visible), allServices }
}
export type SiteContent = ReturnType<typeof mergeContent>

// Public content is cached in the browser so returning visitors see edits without a flash of defaults
const CACHE = 'sp-content-v1'
const readCache = (): Overrides | undefined => {
  try { const v = localStorage.getItem(CACHE); return v ? JSON.parse(v) : undefined } catch { return undefined }
}

async function requireSupabase() {
  const { supabase } = await import('./supabase')
  if (!supabase) throw new Error('Supabase is not configured')
  return supabase
}

export async function fetchOverrides(): Promise<Overrides> {
  if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) return {}
  const supabase = await requireSupabase()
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
  return (msg?: string) => waLinkFor(site.whatsapp, msg ?? site.whatsappMessage)
}

// ---- admin helpers ----
export async function saveSection(key: string, value: unknown, userId?: string) {
  const supabase = await requireSupabase()
  const { error } = await supabase.from('site_content').upsert({ key, value, updated_at: new Date().toISOString(), updated_by: userId ?? null })
  if (error) throw error
}

export async function resetSection(key: string) {
  const supabase = await requireSupabase()
  const { error } = await supabase.from('site_content').delete().eq('key', key)
  if (error) throw error
}

export async function publishSite(): Promise<void> {
  const supabase = await requireSupabase()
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
  const supabase = await requireSupabase()
  const isSvg = file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg')
  if (!isSvg && !['image/png', 'image/webp', 'image/jpeg'].includes(file.type)) throw new Error('Please use a PNG, WebP, JPG or SVG logo')
  if (file.size > 15 * 1024 * 1024) throw new Error('That image is too large (15 MB maximum)')
  const source = isSvg ? await rasterizeSvg(file, 800) : file
  const bmp = await createImageBitmap(source)
  const scale = Math.min(1, 800 / bmp.width)
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * scale)
  c.height = Math.round(bmp.height * scale)
  try {
    const ctx = c.getContext('2d')
    if (!ctx) throw new Error('Could not process the image')
    ctx.drawImage(bmp, 0, 0, c.width, c.height)
  } finally {
    bmp.close()
  }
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
  ctx.fillStyle = '#FAF8F2'
  ctx.fillRect(0, 0, c.width, c.height)
  ctx.drawImage(bmp, 0, 0, c.width, c.height)
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('Could not process the image'))), 'image/jpeg', 0.82))
}

export async function rasterizeSvg(file: File, maxSize = 1600): Promise<Blob> {
  const source = await file.text()
  const parsed = new DOMParser().parseFromString(source, 'image/svg+xml')
  const root = parsed.documentElement
  if (root.localName !== 'svg' || parsed.getElementsByTagName('parsererror').length) {
    throw new Error('Could not decode this SVG. Check that the file is a valid SVG.')
  }
  const length = (value: string | null) => {
    if (!value || value.trim().endsWith('%')) return 0
    const number = Number.parseFloat(value)
    return Number.isFinite(number) && number > 0 ? number : 0
  }
  const viewBox = (root.getAttribute('viewBox') ?? '').trim().split(/[\s,]+/).map(Number)
  const ratio = viewBox.length === 4 && viewBox[2] > 0 && viewBox[3] > 0 ? viewBox[2] / viewBox[3] : 0
  let width = length(root.getAttribute('width'))
  let height = length(root.getAttribute('height'))
  if (ratio) {
    if (width && !height) height = width / ratio
    else if (height && !width) width = height * ratio
    else if (!width && !height) {
      width = ratio >= 1 ? maxSize : maxSize * ratio
      height = width / ratio
    }
  }

  const url = URL.createObjectURL(new Blob([source], { type: 'image/svg+xml' }))
  const image = new Image()
  try {
    image.src = url
    try {
      await image.decode()
    } catch {
      throw new Error('Could not decode this SVG. Check that it is a valid SVG with a viewBox or width and height.')
    }
    width ||= image.naturalWidth
    height ||= image.naturalHeight
    if (!width || !height) throw new Error('Could not determine the SVG dimensions. Add a viewBox or width and height.')
    const scale = Math.min(1, maxSize / Math.max(width, height))
    const c = document.createElement('canvas')
    c.width = Math.max(1, Math.round(width * scale))
    c.height = Math.max(1, Math.round(height * scale))
    const ctx = c.getContext('2d')
    if (!ctx) throw new Error('Could not process the SVG image')
    ctx.drawImage(image, 0, 0, c.width, c.height)
    return await new Promise((resolve, reject) => {
      c.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Could not process the SVG image'))), 'image/png')
    })
  } finally {
    URL.revokeObjectURL(url)
  }
}

export async function uploadImage(file: File, folder: string): Promise<string> {
  const supabase = await requireSupabase()
  const isSvg = file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg')
  if (!isSvg && !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Please use a JPG, PNG, WebP or SVG image')
  if (file.size > 15 * 1024 * 1024) throw new Error('That image is too large (15 MB maximum)')
  const blob = isSvg ? await rasterizeSvg(file) : await shrink(file)
  const extension = isSvg ? 'png' : 'jpg'
  const contentType = isSvg ? 'image/png' : 'image/jpeg'
  const path = `${folder}-${Date.now()}.${extension}`
  const { error } = await supabase.storage.from('site-images').upload(path, blob, { contentType, cacheControl: '31536000' })
  if (error) throw error
  return supabase.storage.from('site-images').getPublicUrl(path).data.publicUrl
}
