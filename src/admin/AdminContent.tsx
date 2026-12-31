import { useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, Navigate } from 'react-router-dom'
import {
  ArrowDown, ArrowLeft, ArrowUp, ExternalLink, Eye, EyeOff, ImageUp, Loader2, Plus, Rocket, RotateCcw, Trash2,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { SITE } from '../config'
import {
  BRAND_DEFAULTS, HOME_DEFAULTS, PRIVACY_DEFAULTS, RESERVED_SLUGS, mergeContent, publishSite, resetSection, saveSection, slugOk, slugify, uploadImage, uploadLogo,
  useContentQuery, type CallbackContent, type PrivacyContent, type ServiceTextCard, type SiteContent,
} from '../lib/content'
import { useIdleSignOut } from './useIdleSignOut'
import Seo from '../components/Seo'

const input = 'w-full rounded-lg border border-ink/20 bg-cream px-3 py-2.5 text-base leading-relaxed focus:outline-none focus:ring-2 focus:ring-brand'
const PALETTE = ['#006553', '#00937E', '#7BBC86', '#F49401']
const HOME_LABELS: Record<string, string> = {
  hero: 'Hero banner (always shown)',
  about: 'About block',
  services: 'Service cards',
  howItWorks: 'How it works',
  childNeeds: 'What does your child need help with?',
  commonQuestions: 'Common questions',
  closingCta: 'Closing call to action',
}
const SERVICE_LABELS: Record<string, string> = { points: 'Service information', enquiry: 'Enquiry form', others: 'Links to other services' }
const HEADER_LABELS: Record<string, string> = { home: 'Home', about: 'About', 'family-guidance': 'Family guidance', services: 'Services', contact: 'Contact', intake: 'Intake form' }

type SvcDraft = {
  key: string; slug: string; saved: boolean; nav: string; title: string; description: string; h1: string; intro: string
  points: string; image: string; imageAlt: string; accent: string; visible: boolean
  reassurance: string; trust: string; helpTitle: string; helpIntro: string; help: string
  benefitsTitle: string; benefits: ServiceTextCard[]
  stepsTitle: string; steps: ServiceTextCard[]; faqsTitle: string; faqs: ServiceTextCard[]
}
type Layout = SiteContent['layout']
type CallbackDraft = Omit<CallbackContent, 'ndisOptions' | 'fundingOptions' | 'serviceOptions' | 'ageOptions' | 'callTimeOptions'> & {
  ndisOptions: string
  fundingOptions: string
  serviceOptions: string
  ageOptions: string
  callTimeOptions: string
}
type Drafts = {
  site: { phone: string; whatsapp: string; email: string; address: string; hours: string; facebook: string; instagram: string; abn: string; city: string; description: string }
  home: SiteContent['home']
  footer: SiteContent['footer']
  brand: SiteContent['brand']
  privacy: PrivacyContent
  layout: Layout
  callback: CallbackDraft
  services: SvcDraft[]
}

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v))

function toDrafts(c: SiteContent): Drafts {
  return {
    site: {
      phone: c.site.phone, whatsapp: c.site.whatsapp, email: c.site.email, address: c.site.address,
      hours: c.site.hours.join('\n'), facebook: c.site.social.facebook, instagram: c.site.social.instagram,
      abn: c.site.abn, city: c.site.city, description: c.site.description,
    },
    home: { ...c.home },
    footer: { ...c.footer },
    brand: { ...c.brand },
    privacy: { ...c.privacy },
    layout: clone(c.layout),
    callback: {
      ndisQuestion: c.callback.ndisQuestion, ndisOptions: c.callback.ndisOptions.join('\n'),
      fundingQuestion: c.callback.fundingQuestion, fundingOptions: c.callback.fundingOptions.join('\n'),
      serviceQuestion: c.callback.serviceQuestion, serviceOptions: c.callback.serviceOptions.join('\n'),
      ageQuestion: c.callback.ageQuestion, ageOptions: c.callback.ageOptions.join('\n'),
      nameLabel: c.callback.nameLabel, phoneLabel: c.callback.phoneLabel, emailLabel: c.callback.emailLabel, suburbLabel: c.callback.suburbLabel,
      callTimeQuestion: c.callback.callTimeQuestion, callTimeOptions: c.callback.callTimeOptions.join('\n'),
    },
    services: c.allServices.map((s) => ({
      key: s.slug, slug: s.slug, saved: true, nav: s.nav, title: s.title, description: s.description, h1: s.h1, intro: s.intro,
      points: s.points.join('\n'), image: s.image, imageAlt: s.imageAlt, accent: s.accent, visible: s.visible,
      reassurance: s.reassurance, trust: s.trust.join('\n'), helpTitle: s.helpTitle, helpIntro: s.helpIntro, help: s.help.join('\n'),
      benefitsTitle: s.benefitsTitle, benefits: s.benefits.map((card) => ({ ...card })),
      stepsTitle: s.stepsTitle, steps: s.steps.map((card) => ({ ...card })),
      faqsTitle: s.faqsTitle, faqs: s.faqs.map((faq) => ({ title: faq.question, text: faq.answer })),
    })),
  }
}

function Field({ label, value, onChange, textarea, rows = 3, max = 200, hint, disabled }: {
  label: string; value: string; onChange: (v: string) => void; textarea?: boolean; rows?: number; max?: number; hint?: string; disabled?: boolean
}) {
  return (
    <label className="block text-base font-semibold">
      {label}
      <div className="mt-1 font-normal">
        {textarea
          ? <textarea rows={rows} maxLength={max} className={input} value={value} onChange={(e) => onChange(e.target.value)} />
          : <input maxLength={max} disabled={disabled} className={`${input} disabled:bg-cream`} value={value} onChange={(e) => onChange(e.target.value)} />}
      </div>
      {hint && <span className="mt-1 block text-sm font-normal leading-relaxed text-green">{hint}</span>}
    </label>
  )
}

function Select({ label, value, options, onChange }: { label: string; value: string; options: [string, string][]; onChange: (v: string) => void }) {
  return (
    <label className="block text-base font-semibold">
      {label}
      <select className={`${input} mt-1 font-normal`} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </label>
  )
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-3 text-base font-semibold leading-relaxed">
      <input type="checkbox" className="h-5 w-5 shrink-0" checked={checked} onChange={(e) => onChange(e.target.checked)} /> {label}
    </label>
  )
}

function SectionList({ order, hidden, labels, locked = [], showVisibility = true, onChange }: {
  order: string[]; hidden: string[]; labels: Record<string, string>; locked?: string[]; showVisibility?: boolean; onChange: (order: string[], hidden: string[]) => void
}) {
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir
    if (j < 0 || j >= order.length) return
    const o = [...order];[o[i], o[j]] = [o[j], o[i]]
    onChange(o, hidden)
  }
  const toggle = (id: string) => onChange(order, hidden.includes(id) ? hidden.filter((h) => h !== id) : [...hidden, id])
  const btn = 'rounded-full p-2 hover:bg-mist disabled:opacity-30'
  return (
    <ul className="divide-y divide-sage rounded-xl border border-sage">
      {order.map((id, i) => (
        <li key={id} className="flex items-center gap-2 px-3 py-2">
          <span className={`flex-1 text-base font-semibold ${showVisibility && hidden.includes(id) ? 'line-through' : ''}`}>{labels[id] ?? id}</span>
          <button type="button" className={btn} disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up"><ArrowUp size={18} /></button>
          <button type="button" className={btn} disabled={i === order.length - 1} onClick={() => move(i, 1)} aria-label="Move down"><ArrowDown size={18} /></button>
          {showVisibility && (
            <button type="button" className={btn} disabled={locked.includes(id)} onClick={() => toggle(id)} aria-label={hidden.includes(id) ? 'Show' : 'Hide'}>
              {hidden.includes(id) ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          )}
        </li>
      ))}
    </ul>
  )
}

function ImageField({ label, value, fallback, fallbackLabel = 'Use the default image', folder, onChange, uploader = uploadImage, previewClass = 'bg-cream object-cover', accept = 'image/jpeg,image/png,image/webp,image/svg+xml,.svg', note = 'JPG, PNG and WebP images are resized and photo metadata is removed. SVG images are converted to PNG. Click Save to publish.' }: {
  label: string; value: string; fallback: string; fallbackLabel?: string; folder: string; onChange: (url: string) => void
  uploader?: (file: File, folder: string) => Promise<string>; previewClass?: string; accept?: string; note?: string
}) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setBusy(true); setErr('')
    try { onChange(await uploader(file, folder)) }
    catch (x: any) { setErr(x?.message ?? 'Upload failed') }
    finally { setBusy(false) }
  }
  return (
    <div>
      <p className="text-base font-semibold">{label}</p>
      <div className="mt-2 flex flex-wrap items-center gap-4">
        {value
          ? <img src={value} alt="" onError={(e) => { e.currentTarget.style.opacity = '0.2' }} onLoad={(e) => { e.currentTarget.style.opacity = '1' }} className={`h-24 w-36 rounded-lg ${previewClass}`} />
          : <div className="flex h-24 w-36 items-center justify-center rounded-lg bg-cream text-sm text-green">No image</div>}
        <div className="space-y-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-brand px-4 py-2.5 text-base font-semibold text-cream">
            {busy ? <Loader2 size={16} className="animate-spin" /> : <ImageUp size={16} />}
            {busy ? 'Uploading…' : 'Upload image'}
            <input type="file" accept={accept} className="hidden" onChange={pick} disabled={busy} />
          </label>
          <button type="button" onClick={() => onChange(fallback)} className="block text-xs underline">{fallbackLabel}</button>
        </div>
      </div>
      <p className="mt-1 text-sm leading-relaxed text-green">{note}</p>
      {err && <p className="mt-1 border-l-2 border-orange pl-2 text-xs font-semibold text-green">{err}</p>}
    </div>
  )
}

function CardsEditor({ label, cards, onChange, titleLabel = 'Title', textLabel = 'Description' }: {
  label: string; cards: ServiceTextCard[]; onChange: (cards: ServiceTextCard[]) => void; titleLabel?: string; textLabel?: string
}) {
  return (
    <fieldset className="space-y-4 rounded-xl border border-sage p-4 sm:p-5">
      <legend className="px-1 text-base font-semibold">{label}</legend>
      {cards.map((card, index) => (
        <div key={index} className="space-y-3 rounded-lg bg-mist p-3">
          <div className="flex items-center justify-between">
            <p className="text-base font-semibold">{label} {index + 1}</p>
            <button type="button" onClick={() => onChange(cards.filter((_, i) => i !== index))} className="inline-flex items-center gap-1 text-sm underline">
              <Trash2 size={13} /> Remove
            </button>
          </div>
          <Field label={titleLabel} max={120} value={card.title} onChange={(v) => onChange(cards.map((x, i) => i === index ? { ...x, title: v } : x))} />
          <Field label={textLabel} textarea rows={3} max={600} value={card.text} onChange={(v) => onChange(cards.map((x, i) => i === index ? { ...x, text: v } : x))} />
        </div>
      ))}
      <button type="button" onClick={() => onChange([...cards, { title: '', text: '' }])} className="inline-flex items-center gap-1 rounded-full border border-brand px-4 py-2 text-sm font-semibold text-brand hover:bg-brand hover:text-cream">
        <Plus size={14} /> Add {label.toLowerCase()}
      </button>
    </fieldset>
  )
}

export default function AdminContent() {
  useIdleSignOut(30)
  const qc = useQueryClient()
  const { content, isFetched, isError } = useContentQuery()
  const session = useQuery({ queryKey: ['session'], queryFn: async () => (await supabase?.auth.getSession())?.data.session ?? null })
  const [d, setD] = useState<Drafts | null>(null)
  const [tab, setTab] = useState<'home' | 'services' | 'callback' | 'privacy' | 'layout' | 'logo' | 'contact'>('home')
  const [sel, setSel] = useState('')
  const [servicePageTab, setServicePageTab] = useState<'page1' | 'page2'>('page1')
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null)
  const [pubBusy, setPubBusy] = useState(false)
  const [pubMsg, setPubMsg] = useState<{ ok: boolean; msg: string } | null>(null)
  const meta = useQuery({
    queryKey: ['publish-meta'],
    enabled: !!session.data,
    queryFn: async () => {
      const { data, error } = await supabase!.from('site_content').select('key,updated_at,value')
      if (error) throw error
      const rows = data ?? []
      const publishedAt = rows.find((r: any) => r.key === 'publish_state')?.value?.at as string | undefined
      const times = rows.filter((r: any) => r.key !== 'publish_state').map((r: any) => new Date(r.updated_at).getTime())
      return { publishedAt, lastEdit: times.length ? Math.max(...times) : 0 }
    },
  })
  const dirty = !!meta.data && meta.data.lastEdit > (meta.data.publishedAt ? new Date(meta.data.publishedAt).getTime() : 0)

  useEffect(() => {
    const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'
    document.head.appendChild(m)
    return () => { m.remove() }
  }, [])
  useEffect(() => { if (isFetched && !d) setD(toDrafts(content)) }, [isFetched, content, d])

  if (session.isLoading) return <p className="p-6">Loading…</p>
  if (!session.data) return <Navigate to="/admin/login" replace />
  if (!d) return <p className="p-6">Loading content…</p>

  const uid = session.data.user.id
  const defaults = toDrafts(mergeContent({}))
  const cur = d.services.find((s) => s.key === sel) ?? d.services[0]
  const tabs = [
    { id: 'home', label: 'Home page', description: 'Hero and about content' },
    { id: 'services', label: 'Services', description: 'Service pages and details' },
    { id: 'callback', label: 'Callback form', description: 'Questions and answer choices' },
    { id: 'privacy', label: 'Privacy policy', description: 'Policy dates and contact details' },
    { id: 'layout', label: 'Page layout', description: 'Section order and visibility' },
    { id: 'logo', label: 'Logo and tagline', description: 'Brand images and name' },
    { id: 'contact', label: 'Contact and footer', description: 'Business details and footer text' },
  ] as const
  const activeTab = tabs.find((item) => item.id === tab) ?? tabs[0]

  async function run(fn: () => Promise<void>, done = 'Saved. Your changes are live.') {
    setBusy(true); setStatus(null)
    try {
      await fn()
      await Promise.all([qc.invalidateQueries({ queryKey: ['site-content'] }), qc.invalidateQueries({ queryKey: ['publish-meta'] })])
      setStatus({ ok: true, msg: done })
    } catch (e: any) { setStatus({ ok: false, msg: e?.message ?? 'Could not save' }) }
    finally { setBusy(false) }
  }
  const fail = (msg: string) => setStatus({ ok: false, msg })
  async function publish() {
    setPubBusy(true); setPubMsg(null)
    try {
      await publishSite()
      await qc.invalidateQueries({ queryKey: ['publish-meta'] })
      setPubMsg({ ok: true, msg: 'Publishing started. It usually finishes in about a minute.' })
    } catch (e: any) { setPubMsg({ ok: false, msg: e?.message ?? 'Could not start publishing' }) }
    finally { setPubBusy(false) }
  }

  // ----- services -----
  const updCur = (patch: Partial<SvcDraft>) => setD({ ...d, services: d.services.map((s) => (s.key === cur.key ? { ...s, ...patch } : s)) })
  const moveSvc = (i: number, dir: -1 | 1) => {
    const j = i + dir
    if (j < 0 || j >= d.services.length) return
    const a = [...d.services];[a[i], a[j]] = [a[j], a[i]]
    setD({ ...d, services: a })
  }
  function uniqueSlug(base: string) {
    let s = base, n = 2
    while (d!.services.some((x) => x.slug === s) || RESERVED_SLUGS.includes(s)) s = `${base}-${n++}`
    return s
  }
  function addService() {
    const key = Math.random().toString(36).slice(2)
    const draft: SvcDraft = {
      key, slug: uniqueSlug('new-service'), saved: false, nav: 'New service', title: `New service | ${SITE.name}`, description: '',
      h1: 'New service', intro: '', points: '', image: '', imageAlt: '', accent: PALETTE[d!.services.length % PALETTE.length], visible: true,
      reassurance: '', trust: '', helpTitle: '', helpIntro: '', help: '',
      benefitsTitle: '', benefits: [], stepsTitle: '', steps: [], faqsTitle: '', faqs: [],
    }
    setD({ ...d!, services: [...d!.services, draft] }); setSel(key); setServicePageTab('page1'); setStatus(null)
  }
  function removeService() {
    if (d!.services.length <= 1) return fail('Keep at least one service.')
    if (!window.confirm(`Remove "${cur.nav}"? Its page will stop working once you save.`)) return
    const rest = d!.services.filter((s) => s.key !== cur.key)
    setD({ ...d!, services: rest }); setSel(rest[0].key)
  }
  function onNavChange(v: string) {
    const autoSlug = !cur.saved && cur.slug === slugify(cur.nav)
    updCur({ nav: v, ...(autoSlug && slugOk(slugify(v)) ? { slug: slugify(v) } : {}) })
  }
  function saveServices() {
    const list = d!.services
    for (const s of list) {
      if (!s.nav.trim()) return fail('Every service needs a name.')
      if (!slugOk(s.slug)) return fail(`"${s.nav}": the web address must use lowercase letters, numbers and hyphens, and cannot be one of: ${RESERVED_SLUGS.join(', ')}.`)
    }
    if (new Set(list.map((s) => s.slug)).size !== list.length) return fail('Two services share the same web address.')
    if (!list.some((s) => s.visible)) return fail('At least one service must be visible.')
    const hasIncompleteCard = list.some((s) =>
      [...s.benefits, ...s.steps, ...s.faqs].some((card) => (card.title.trim() || card.text.trim()) && (!card.title.trim() || !card.text.trim())),
    )
    if (hasIncompleteCard) return fail('Complete or remove each started Page 2 card, step, and FAQ before saving.')
    return run(async () => {
      await saveSection('services', list.map((s) => ({
        slug: s.slug, nav: s.nav.trim(), title: s.title, description: s.description, h1: s.h1, intro: s.intro,
        points: s.points.split('\n').map((x) => x.trim()).filter(Boolean), image: s.image, imageAlt: s.imageAlt, accent: s.accent, visible: s.visible,
        reassurance: s.reassurance.trim(), trust: s.trust.split('\n').map((x) => x.trim()).filter(Boolean),
        helpTitle: s.helpTitle.trim(), helpIntro: s.helpIntro.trim(), help: s.help.split('\n').map((x) => x.trim()).filter(Boolean),
        benefitsTitle: s.benefitsTitle.trim(), benefits: s.benefits.map((card) => ({ title: card.title.trim(), text: card.text.trim() })),
        stepsTitle: s.stepsTitle.trim(), steps: s.steps.map((card) => ({ title: card.title.trim(), text: card.text.trim() })),
        faqsTitle: s.faqsTitle.trim(), faqs: s.faqs.map((card) => ({ question: card.title.trim(), answer: card.text.trim() })),
      })), uid)
      setD((p) => (p ? { ...p, services: p.services.map((s) => ({ ...s, saved: true })) } : p))
    })
  }

  // ----- other tabs -----
  const setLayout = (fn: (l: Layout) => void) => { const l = clone(d.layout); fn(l); setD({ ...d, layout: l }) }
  const saveHome = () => run(() => saveSection('home', d.home, uid))
  const saveLayout = () => run(() => saveSection('layout', d.layout, uid))
  const saveBrand = () => run(() => saveSection('brand', d.brand, uid))
  const savePrivacy = () => run(() => saveSection('privacy', d.privacy, uid))
  function saveCallback() {
    const c = d!.callback
    const optionFields = ['ndisOptions', 'fundingOptions', 'serviceOptions', 'ageOptions', 'callTimeOptions'] as const
    const options = Object.fromEntries(optionFields.map((key) => [
      key,
      c[key].split('\n').map((line) => line.trim()).filter(Boolean),
    ])) as Pick<CallbackContent, typeof optionFields[number]>
    if (Object.values(options).some((list) => !list.length)) return fail('Each callback question needs at least one answer choice.')
    if (Object.values(options).some((list) => new Set(list.map((x) => x.toLowerCase())).size !== list.length)) {
      return fail('Answer choices must be unique within each question.')
    }
    const labels = [
      c.ndisQuestion, c.fundingQuestion, c.serviceQuestion, c.ageQuestion, c.nameLabel,
      c.phoneLabel, c.emailLabel, c.suburbLabel, c.callTimeQuestion,
    ]
    if (labels.some((label) => !label.trim())) return fail('Every callback question and contact field needs a label.')
    return run(() => saveSection('callback', { ...c, ...options }, uid))
  }
  function saveContact() {
    const s = d!.site
    const ok = (v: string) => !v || v.startsWith('https://')
    if (!ok(s.facebook) || !ok(s.instagram)) return fail('Social links must start with https://')
    const wa = s.whatsapp.replace(/\D/g, '')
    if (wa.length < 8) return fail('WhatsApp number must be digits only, with country code, e.g. 61412345678')
    return run(async () => {
      await saveSection('site', {
        phone: s.phone, whatsapp: wa, email: s.email, address: s.address, abn: s.abn, city: s.city, description: s.description,
        hours: s.hours.split('\n').map((x) => x.trim()).filter(Boolean),
        social: { facebook: s.facebook, instagram: s.instagram },
      }, uid)
      await saveSection('footer', d!.footer, uid)
    })
  }
  function reset(keys: string[], apply: () => void, what: string) {
    if (!window.confirm(`Reset ${what} to the original settings? This cannot be undone.`)) return
    return run(async () => { for (const k of keys) await resetSection(k); apply() }, 'Reset to defaults.')
  }

  const SaveBar = ({ onSave, onReset }: { onSave: () => void; onReset: () => void }) => (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <button onClick={onSave} disabled={busy} className="rounded-full bg-brand px-6 py-2.5 font-semibold text-cream disabled:opacity-50">{busy ? 'Saving…' : 'Save and publish'}</button>
      <button onClick={onReset} disabled={busy} className="inline-flex items-center gap-1 rounded-full border border-ink/25 px-4 py-2 text-sm font-semibold hover:bg-cream"><RotateCcw size={14} /> Reset to defaults</button>
      {status && <span className={`border-b-2 border-orange text-sm font-semibold text-green`}>{status.msg}</span>}
    </div>
  )

  return (
    <div className="min-h-screen bg-mist font-body text-ink">
      <header className="border-b border-sage">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link to="/admin" className="inline-flex items-center gap-1 text-sm font-semibold hover:underline"><ArrowLeft size={16} /> Enquiries</Link>
          <a href="/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold hover:underline">View site <ExternalLink size={14} /></a>
        </div>
      </header>

      <Seo title={`Site content | ${SITE.name}`} description={`Private site content editor for ${SITE.name}.`} path="/admin/content" />
      <main id="main" className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="font-display text-3xl font-bold">Site content</h1>
        <p className="mt-1 text-base text-green">Choose an area below to edit the text, images, services or layout of the public website.</p>
        {isError && <p className="mt-4 rounded-xl border border-sage bg-cream p-3 text-sm text-green">Saved content could not be loaded. Check that content.sql has been run in Supabase. Defaults are shown.</p>}

        <section className="mt-6 rounded-2xl border border-sage bg-cream p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="flex items-center gap-2 font-display text-lg font-bold"><Rocket size={18} /> Publish to search engines</h2>
              <p className="mt-1 max-w-lg text-base leading-relaxed text-green">Visitors see your edits straight away. Publishing rebuilds the site so Google and link previews pick up the new wording too.</p>
              <p className="mt-2 text-sm font-semibold">
                {dirty ? <span className="text-green">Changes not published yet</span> : <span className="text-green">Up to date</span>}
                {meta.data?.publishedAt && <span className="font-normal text-green"> · Last published {new Date(meta.data.publishedAt).toLocaleString('en-AU', { dateStyle: 'medium', timeStyle: 'short' })}</span>}
              </p>
            </div>
            <button onClick={publish} disabled={pubBusy} className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-2.5 font-semibold text-cream disabled:opacity-50">
              {pubBusy ? <Loader2 size={16} className="animate-spin" /> : <Rocket size={16} />} {pubBusy ? 'Starting…' : 'Publish site'}
            </button>
          </div>
          {pubMsg && <p className="mt-3 border-l-2 border-orange pl-2 text-sm font-semibold text-green">{pubMsg.msg}</p>}
        </section>

        <div className="mt-6 grid items-start gap-5 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-6">
          <nav aria-label="Site content sections" className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:sticky lg:top-4 lg:grid-cols-1">
            {tabs.map(({ id, label, description }) => (
              <button
                key={id}
                type="button"
                aria-pressed={tab === id}
                aria-controls="content-settings-panel"
                onClick={() => { setTab(id); setStatus(null) }}
                className={`rounded-xl border p-3 text-left transition ${tab === id ? 'border-brand bg-brand text-cream shadow-sm' : 'border-sage bg-cream hover:border-brand hover:bg-white'}`}
              >
                <span className="block text-base font-semibold">{label}</span>
                <span className={`mt-1 block text-sm leading-snug ${tab === id ? 'text-cream/85' : 'text-green'}`}>{description}</span>
              </button>
            ))}
          </nav>

          <section id="content-settings-panel" aria-label={activeTab.label} className="min-w-0 space-y-5 rounded-2xl border border-sage bg-cream p-4 shadow-sm sm:p-6 md:p-8">
            <div className="border-b border-sage pb-4">
              <h2 className="font-display text-xl font-bold">{activeTab.label}</h2>
              <p className="mt-1 text-base text-green">{activeTab.description}</p>
            </div>
          {tab === 'home' && (<>
            <fieldset className="space-y-4 rounded-xl border border-sage p-4 sm:p-5">
              <legend className="px-1 text-base font-semibold">Hero banner</legend>
              <Field label="Headline" max={120} value={d.home.headline} onChange={(v) => setD({ ...d, home: { ...d.home, headline: v } })} />
              <Field label="Supporting line" textarea rows={3} max={300} value={d.home.subline} onChange={(v) => setD({ ...d, home: { ...d.home, subline: v } })} />
              <ImageField label="Hero image" folder="hero" fallback={HOME_DEFAULTS.heroImage} value={d.home.heroImage} onChange={(v) => setD({ ...d, home: { ...d.home, heroImage: v } })} />
              <Field label="Hero image description" hint="Read aloud by screen readers." value={d.home.heroAlt} onChange={(v) => setD({ ...d, home: { ...d.home, heroAlt: v } })} />
            </fieldset>
            <fieldset className="space-y-4 rounded-xl border border-sage p-4 sm:p-5">
              <legend className="px-1 text-base font-semibold">About block</legend>
              <p className="text-sm leading-relaxed text-green">Switch this block on in Page layout to show it on the homepage.</p>
              <Field label="Heading" max={80} value={d.home.aboutHeading} onChange={(v) => setD({ ...d, home: { ...d.home, aboutHeading: v } })} />
              <Field label="Text" textarea rows={5} max={1500} hint="Leave a blank line between paragraphs." value={d.home.aboutBody} onChange={(v) => setD({ ...d, home: { ...d.home, aboutBody: v } })} />
              <ImageField label="Image (optional)" folder="about" fallback="" fallbackLabel="Remove image" value={d.home.aboutImage} onChange={(v) => setD({ ...d, home: { ...d.home, aboutImage: v } })} />
              <Field label="Image description" value={d.home.aboutAlt} onChange={(v) => setD({ ...d, home: { ...d.home, aboutAlt: v } })} />
            </fieldset>
            <SaveBar onSave={saveHome} onReset={() => reset(['home'], () => setD({ ...d, home: defaults.home }), 'the home page text and images')} />
          </>)}

          {tab === 'services' && (<>
            <p className="text-base leading-relaxed text-green">The order here is used in the menu, footer and cards. Hidden services keep their settings but disappear from the site.</p>
            <ul className="divide-y divide-sage rounded-xl border border-sage">
              {d.services.map((s, i) => (
                <li key={s.key} className={`flex items-center gap-2 px-3 py-2 ${s.key === cur.key ? 'bg-mist' : ''}`}>
                  <button type="button" onClick={() => { setSel(s.key); setStatus(null) }} className="flex flex-1 items-center gap-3 text-left text-base font-semibold">
                    <span className="h-3 w-3 rounded-full" style={{ background: s.accent }} />
                    <span className={s.visible ? '' : 'line-through'}>{s.nav}</span>
                    {!s.saved && <span className="rounded-full border border-orange bg-cream px-2 py-0.5 text-xs text-green">new</span>}
                  </button>
                  <button type="button" className="rounded-full p-2 hover:bg-cream disabled:opacity-30" disabled={i === 0} onClick={() => moveSvc(i, -1)} aria-label="Move up"><ArrowUp size={18} /></button>
                  <button type="button" className="rounded-full p-2 hover:bg-cream disabled:opacity-30" disabled={i === d.services.length - 1} onClick={() => moveSvc(i, 1)} aria-label="Move down"><ArrowDown size={18} /></button>
                  <button type="button" className="rounded-full p-2 hover:bg-cream" onClick={() => setD({ ...d, services: d.services.map((x) => (x.key === s.key ? { ...x, visible: !x.visible } : x)) })} aria-label={s.visible ? 'Hide' : 'Show'}>
                    {s.visible ? <Eye size={18} /> : <EyeOff size={18} />}
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" onClick={addService} className="inline-flex items-center gap-2 rounded-full border border-brand px-4 py-2.5 text-base font-semibold text-brand hover:bg-brand hover:text-cream"><Plus size={18} /> Add a service</button>

            <hr className="border-sage" />
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-xl font-bold">Edit: {cur.nav}</h2>
              <button type="button" onClick={removeService} className="inline-flex items-center gap-1 rounded-full border border-sage px-3 py-2 text-sm font-semibold text-green hover:bg-cream"><Trash2 size={16} /> Remove</button>
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Service page content">
              <button type="button" aria-pressed={servicePageTab === 'page1'} onClick={() => setServicePageTab('page1')}
                className={`rounded-full border px-4 py-2 text-sm font-semibold ${servicePageTab === 'page1' ? 'border-brand bg-brand text-cream' : 'border-ink/25 hover:bg-cream'}`}>
                Basics
              </button>
              <button type="button" aria-pressed={servicePageTab === 'page2'} onClick={() => setServicePageTab('page2')}
                className={`rounded-full border px-4 py-2 text-sm font-semibold ${servicePageTab === 'page2' ? 'border-brand bg-brand text-cream' : 'border-ink/25 hover:bg-cream'}`}>
                Additional sections
              </button>
            </div>
            {servicePageTab === 'page1' ? (
              <>
                <Field label="Name (menu and cards)" max={60} value={cur.nav} onChange={onNavChange} />
                <Field label="Web address" max={60} disabled={cur.saved} value={cur.slug} onChange={(v) => updCur({ slug: v.toLowerCase() })}
                  hint={cur.saved ? `Fixed once saved: /${cur.slug}. Changing it would break existing links.` : `Lowercase letters, numbers and hyphens. The page will be at /${cur.slug}`} />
                <label className="block text-sm font-semibold">Accent colour
                  <div className="mt-1 flex items-center gap-2">
                    {PALETTE.map((c) => <button key={c} type="button" aria-label={c} aria-pressed={cur.accent === c} onClick={() => updCur({ accent: c })} className={`h-8 w-8 rounded-full border-2 shadow ${cur.accent === c ? 'border-green ring-2 ring-sage' : 'border-cream'}`} style={{ background: c }} />)}
                  </div>
                </label>
                <h3 className="font-display text-base font-bold">Hero content</h3>
                <Field label="Hero heading" max={120} value={cur.h1} onChange={(v) => updCur({ h1: v })} />
                <Field label="Hero introduction" textarea max={400} value={cur.intro} onChange={(v) => updCur({ intro: v })} />
                <Field label="Bullet points" textarea rows={5} max={800} hint="One point per line." value={cur.points} onChange={(v) => updCur({ points: v })} />
                <ImageField label="Hero image" folder={`services/${cur.slug || 'service'}`} fallback={defaults.services.find((x) => x.slug === cur.slug)?.image ?? ''}
                  fallbackLabel={defaults.services.some((x) => x.slug === cur.slug) ? 'Use the default image' : 'Remove image'} value={cur.image} onChange={(v) => updCur({ image: v })} />
                <Field label="Hero image description" hint="Read aloud by screen readers." value={cur.imageAlt} onChange={(v) => updCur({ imageAlt: v })} />
                <Field label="Search result title" hint="Shown in Google and the browser tab." max={70} value={cur.title} onChange={(v) => updCur({ title: v })} />
                <Field label="Search result description" textarea rows={2} max={170} value={cur.description} onChange={(v) => updCur({ description: v })} />
              </>
            ) : (
              <div className="space-y-4 rounded-xl border border-sage p-4">
                <p className="text-base leading-relaxed text-green">Add optional highlights, cards, steps and FAQs. Sections with no content stay hidden on the public page.</p>
                <Field label="Short reassurance under the introduction" max={160} value={cur.reassurance} onChange={(v) => updCur({ reassurance: v })} />
                <Field label="Trust highlights" textarea rows={3} max={500} hint="One short highlight per line." value={cur.trust} onChange={(v) => updCur({ trust: v })} />
                <hr className="border-sage" />
                <h3 className="font-display font-bold">What we can help with</h3>
                <Field label="Section heading" max={120} value={cur.helpTitle} onChange={(v) => updCur({ helpTitle: v })} />
                <Field label="Introduction" textarea rows={2} max={300} value={cur.helpIntro} onChange={(v) => updCur({ helpIntro: v })} />
                <Field label="Help points" textarea rows={5} max={1000} hint="One point per line. If left blank, the existing bullet points above are used." value={cur.help} onChange={(v) => updCur({ help: v })} />
                <hr className="border-sage" />
                <Field label="Benefits section heading" max={120} value={cur.benefitsTitle} onChange={(v) => updCur({ benefitsTitle: v })} />
                <CardsEditor label="Benefit" cards={cur.benefits} onChange={(benefits) => updCur({ benefits })} />
                <hr className="border-sage" />
                <Field label="Steps section heading" max={120} value={cur.stepsTitle} onChange={(v) => updCur({ stepsTitle: v })} />
                <CardsEditor label="Step" cards={cur.steps} onChange={(steps) => updCur({ steps })} />
                <hr className="border-sage" />
                <Field label="FAQ section heading" max={120} value={cur.faqsTitle} onChange={(v) => updCur({ faqsTitle: v })} />
                <CardsEditor label="FAQ" titleLabel="Question" textLabel="Answer" cards={cur.faqs} onChange={(faqs) => updCur({ faqs })} />
              </div>
            )}
            <SaveBar onSave={saveServices} onReset={() => reset(['services'], () => { setD({ ...d, services: defaults.services }); setSel('') }, 'all services (added services are removed)')} />
          </>)}

          {tab === 'callback' && (<>
            <p className="text-base leading-relaxed text-green">Edit the callback form's questions, contact field labels and answer choices. Put each answer choice on its own line.</p>
            <h2 className="font-display text-lg font-bold">Question 1: NDIS participant</h2>
            <Field label="Question" max={160} value={d.callback.ndisQuestion} onChange={(v) => setD({ ...d, callback: { ...d.callback, ndisQuestion: v } })} />
            <Field label="Answer choices" textarea rows={3} max={600} hint="One choice per line." value={d.callback.ndisOptions} onChange={(v) => setD({ ...d, callback: { ...d.callback, ndisOptions: v } })} />

            <hr className="border-sage" />
            <h2 className="font-display text-lg font-bold">Question 2: Funding</h2>
            <Field label="Question" max={160} value={d.callback.fundingQuestion} onChange={(v) => setD({ ...d, callback: { ...d.callback, fundingQuestion: v } })} />
            <Field label="Answer choices" textarea rows={3} max={600} hint="One choice per line." value={d.callback.fundingOptions} onChange={(v) => setD({ ...d, callback: { ...d.callback, fundingOptions: v } })} />

            <hr className="border-sage" />
            <h2 className="font-display text-lg font-bold">Question 3: Service interest</h2>
            <Field label="Question" max={160} value={d.callback.serviceQuestion} onChange={(v) => setD({ ...d, callback: { ...d.callback, serviceQuestion: v } })} />
            <Field label="Answer choices" textarea rows={5} max={1000} hint="One choice per line." value={d.callback.serviceOptions} onChange={(v) => setD({ ...d, callback: { ...d.callback, serviceOptions: v } })} />

            <hr className="border-sage" />
            <h2 className="font-display text-lg font-bold">Question 4: Child's age group</h2>
            <Field label="Question" max={160} value={d.callback.ageQuestion} onChange={(v) => setD({ ...d, callback: { ...d.callback, ageQuestion: v } })} />
            <Field label="Answer choices" textarea rows={4} max={800} hint="One choice per line." value={d.callback.ageOptions} onChange={(v) => setD({ ...d, callback: { ...d.callback, ageOptions: v } })} />

            <hr className="border-sage" />
            <h2 className="font-display text-lg font-bold">Question 5: Contact details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name field label" max={80} value={d.callback.nameLabel} onChange={(v) => setD({ ...d, callback: { ...d.callback, nameLabel: v } })} />
              <Field label="Phone field label" max={80} value={d.callback.phoneLabel} onChange={(v) => setD({ ...d, callback: { ...d.callback, phoneLabel: v } })} />
              <Field label="Email field label" max={80} value={d.callback.emailLabel} onChange={(v) => setD({ ...d, callback: { ...d.callback, emailLabel: v } })} />
              <Field label="Suburb field label" max={80} value={d.callback.suburbLabel} onChange={(v) => setD({ ...d, callback: { ...d.callback, suburbLabel: v } })} />
            </div>
            <Field label="Call-time question" max={160} value={d.callback.callTimeQuestion} onChange={(v) => setD({ ...d, callback: { ...d.callback, callTimeQuestion: v } })} />
            <Field label="Call-time answer choices" textarea rows={3} max={600} hint="One choice per line." value={d.callback.callTimeOptions} onChange={(v) => setD({ ...d, callback: { ...d.callback, callTimeOptions: v } })} />
            <SaveBar onSave={saveCallback} onReset={() => reset(['callback'], () => setD({ ...d, callback: defaults.callback }), 'the callback form questions and choices')} />
          </>)}

          {tab === 'privacy' && (<>
            <p className="text-base leading-relaxed text-green">Replace the bracketed details shown in the public Privacy Policy. Keep the overseas countries accurate for the providers you use.</p>
            <Field label="Effective date" max={100} value={d.privacy.effectiveDate} onChange={(v) => setD({ ...d, privacy: { ...d.privacy, effectiveDate: v } })} />
            <Field label="Countries where information may be held" textarea rows={2} max={300} value={d.privacy.overseasCountries} onChange={(v) => setD({ ...d, privacy: { ...d.privacy, overseasCountries: v } })} />
            <Field label="Privacy contact email" max={150} value={d.privacy.email} onChange={(v) => setD({ ...d, privacy: { ...d.privacy, email: v } })} />
            <Field label="Privacy contact phone" max={50} value={d.privacy.phone} onChange={(v) => setD({ ...d, privacy: { ...d.privacy, phone: v } })} />
            <Field label="Postal address or PO box" textarea rows={3} max={300} value={d.privacy.postalAddress} onChange={(v) => setD({ ...d, privacy: { ...d.privacy, postalAddress: v } })} />
            <SaveBar onSave={savePrivacy} onReset={() => reset(['privacy'], () => setD({ ...d, privacy: { ...PRIVACY_DEFAULTS } }), 'the Privacy Policy contact details')} />
          </>)}

          {tab === 'layout' && (<>
            <h2 className="font-display text-lg font-bold">Home page</h2>
            <p className="-mt-3 text-sm text-green">Use the arrows to reorder sections and the eye to show or hide them.</p>
            <SectionList order={d.layout.home.order} hidden={d.layout.home.hidden} labels={HOME_LABELS} locked={['hero']}
              onChange={(order, hidden) => setLayout((l) => { l.home.order = order; l.home.hidden = hidden })} />
            <Select label="Hero image position" value={d.layout.home.heroImage} onChange={(v) => setLayout((l) => { l.home.heroImage = v as Layout['home']['heroImage'] })}
              options={[['right', 'Right of the text'], ['left', 'Left of the text'], ['none', 'No image']]} />

            <hr className="border-sage" />
            <h2 className="font-display text-lg font-bold">Service pages</h2>
            <Toggle label="Show the banner image at the top" checked={d.layout.servicePage.banner} onChange={(v) => setLayout((l) => { l.servicePage.banner = v })} />
            <SectionList order={d.layout.servicePage.order} hidden={d.layout.servicePage.hidden} labels={SERVICE_LABELS}
              onChange={(order, hidden) => setLayout((l) => { l.servicePage.order = order; l.servicePage.hidden = hidden })} />

            <hr className="border-sage" />
            <h2 className="font-display text-lg font-bold">Header and footer</h2>
            <Toggle label="Show the top contact bar" checked={d.layout.header.topBar} onChange={(v) => setLayout((l) => { l.header.topBar = v })} />
            <h3 className="font-semibold">Main menu order</h3>
            <p className="-mt-3 text-xs text-green">Use the arrows to move menu options left or right. This order is also used in the mobile menu.</p>
            <SectionList
              order={d.layout.header.navOrder}
              hidden={[]}
              labels={HEADER_LABELS}
              showVisibility={false}
              onChange={(order) => setLayout((l) => { l.header.navOrder = order })}
            />
            <Toggle label="Show the Intake form in the menu" checked={d.layout.header.intakeButton} onChange={(v) => setLayout((l) => { l.header.intakeButton = v })} />
            <Toggle label="Show the colour strip above the footer" checked={d.layout.footer.spectrumBar} onChange={(v) => setLayout((l) => { l.footer.spectrumBar = v })} />
            <Toggle label="Show the call-to-action band in the footer" checked={d.layout.footer.ctaBand} onChange={(v) => setLayout((l) => { l.footer.ctaBand = v })} />
            <Toggle label="Show the Services links section" checked={d.layout.footer.services} onChange={(v) => setLayout((l) => { l.footer.services = v })} />
            <Toggle label="Show the About links section" checked={d.layout.footer.about} onChange={(v) => setLayout((l) => { l.footer.about = v })} />
            <Toggle label="Show the Contact details section" checked={d.layout.footer.contact} onChange={(v) => setLayout((l) => { l.footer.contact = v })} />
            <Toggle label="Show the social links section" checked={d.layout.footer.social} onChange={(v) => setLayout((l) => { l.footer.social = v })} />
            <Toggle label="Show the bottom logo, business details and privacy link bar" checked={d.layout.footer.bottomBar} onChange={(v) => setLayout((l) => { l.footer.bottomBar = v })} />
            <SaveBar onSave={saveLayout} onReset={() => reset(['layout'], () => setD({ ...d, layout: defaults.layout }), 'the page layout')} />
          </>)}

          {tab === 'logo' && (<>
            <p className="text-sm text-green">Shown in the site header and footer, with an optional tagline under the name. If no logo is uploaded, the colour-bar mark and the business name are used.</p>
            <ImageField label="Logo" folder="logo" fallback="" fallbackLabel="Remove logo" uploader={uploadLogo} accept="image/png,image/webp,image/jpeg,image/svg+xml,.svg"
              previewClass="border border-sage bg-cream object-contain p-2"
              note="PNG with a transparent background works best (also WebP, JPG or SVG). Resized to 800px wide. SVG images are converted to PNG. Click Save to publish."
              value={d.brand.logo} onChange={(v) => setD({ ...d, brand: { ...d.brand, logo: v } })} />
            <ImageField label="Light version for the dark footer (optional)" folder="logo-light" fallback="" fallbackLabel="Remove light version" uploader={uploadLogo} accept="image/png,image/webp,image/jpeg,image/svg+xml,.svg"
              previewClass="bg-night object-contain p-2"
              note="PNG, WebP, JPG or SVG. SVG images are converted to PNG. If you skip this, your main logo is shown on a small white badge in the footer."
              value={d.brand.logoLight} onChange={(v) => setD({ ...d, brand: { ...d.brand, logoLight: v } })} />
            <Field label="Tagline" max={80} hint="Shown in small text under the business name in the header and footer. Leave blank to hide it."
              value={d.brand.tagline} onChange={(v) => setD({ ...d, brand: { ...d.brand, tagline: v } })} />
            <Select label="Logo size" value={d.brand.logoSize} onChange={(v) => setD({ ...d, brand: { ...d.brand, logoSize: v as SiteContent['brand']['logoSize'] } })}
              options={[['small', 'Small'], ['medium', 'Medium'], ['large', 'Large']]} />
            <Toggle label="Show the business name next to the logo" checked={d.brand.showName} onChange={(v) => setD({ ...d, brand: { ...d.brand, showName: v } })} />
            <p className="text-xs text-green">Untick the name if your logo image already includes it.</p>
            <SaveBar onSave={saveBrand} onReset={() => reset(['brand'], () => setD({ ...d, brand: { ...BRAND_DEFAULTS } }), 'the logo and tagline settings')} />
          </>)}

          {tab === 'contact' && (<>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Phone" max={30} value={d.site.phone} onChange={(v) => setD({ ...d, site: { ...d.site, phone: v } })} />
              <Field label="WhatsApp number" hint="Digits only with country code, e.g. 61412345678" max={20} value={d.site.whatsapp} onChange={(v) => setD({ ...d, site: { ...d.site, whatsapp: v } })} />
              <Field label="Email" max={120} value={d.site.email} onChange={(v) => setD({ ...d, site: { ...d.site, email: v } })} />
              <Field label="ABN" max={30} value={d.site.abn} onChange={(v) => setD({ ...d, site: { ...d.site, abn: v } })} />
              <Field label="City or suburb" max={60} value={d.site.city} onChange={(v) => setD({ ...d, site: { ...d.site, city: v } })} />
              <Field label="Facebook link" hint="Starts with https://. Leave blank to hide." max={200} value={d.site.facebook} onChange={(v) => setD({ ...d, site: { ...d.site, facebook: v } })} />
              <Field label="Instagram link" hint="Starts with https://. Leave blank to hide." max={200} value={d.site.instagram} onChange={(v) => setD({ ...d, site: { ...d.site, instagram: v } })} />
            </div>
            <Field label="Address" max={200} value={d.site.address} onChange={(v) => setD({ ...d, site: { ...d.site, address: v } })} />
            <Field label="Opening hours" textarea rows={4} max={300} hint="One line per row. The first line also appears in the top bar." value={d.site.hours} onChange={(v) => setD({ ...d, site: { ...d.site, hours: v } })} />
            <Field label="Short description of the centre" textarea rows={2} max={200} value={d.site.description} onChange={(v) => setD({ ...d, site: { ...d.site, description: v } })} />
            <hr className="border-sage" />
            <h2 className="font-display text-lg font-bold">Footer call to action</h2>
            <Field label="Headline" max={100} value={d.footer.ctaHeadline} onChange={(v) => setD({ ...d, footer: { ...d.footer, ctaHeadline: v } })} />
            <Field label="Text" textarea rows={2} max={200} value={d.footer.ctaText} onChange={(v) => setD({ ...d, footer: { ...d.footer, ctaText: v } })} />
            <SaveBar onSave={saveContact} onReset={() => reset(['site', 'footer'], () => setD({ ...d, site: defaults.site, footer: defaults.footer }), 'contact details and footer text')} />
          </>)}
          </section>
        </div>

        <p className="mt-6 text-sm leading-relaxed text-green">Changes appear on the live site straight away. Use Publish site above to refresh what search engines and link previews see.</p>
      </main>
    </div>
  )
}
