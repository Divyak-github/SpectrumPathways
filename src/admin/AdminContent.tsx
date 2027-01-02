import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Navigate } from 'react-router-dom'
import {
  ArrowDown, ArrowUp, BookOpen, Briefcase, ChevronDown, Contact, Eye, EyeOff, Home, Image, ImageUp, Layout, Loader2, Phone, Plus, Rocket, RotateCcw, Shield, Trash2,
  type LucideIcon,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { SITE } from '../config'
import {
  HOME_DEFAULTS, RESERVED_SLUGS, SERVICE_DEFAULTS_VERSION, mergeContent, publishSite, resetSection, saveSection, slugOk, slugify, uploadImage, uploadLogo,
  useContentQuery, type CallbackContent, type PrivacyContent, type ServiceTextCard, type SiteContent,
} from '../lib/content'
import { useIdleSignOut } from './useIdleSignOut'
import AdminShell from './AdminShell'
import Seo from '../components/Seo'
import careers from '../careers.json'
import GuideEditor from './GuideEditor'

const input = 'admin-field-control'
const PALETTE = ['#006553', '#00937E', '#7BBC86', '#F49401']
type EditorTab = 'home' | 'services' | 'callback' | 'privacy' | 'layout' | 'logo' | 'contact' | 'guides'
const TAB_IDS: EditorTab[] = ['home', 'services', 'callback', 'contact', 'logo', 'layout', 'privacy']
const DEFAULT_OPEN_PANELS = [
  'home-top',
  'home-faqs',
  'service-list', 'service-name',
  'callback-service',
  'contact-details',
  'logo-picture', 'logo-name',
  'layout-home',
  'privacy-details',
]
const CONTENT_TABS: { id: EditorTab; label: string; description: string; icon: LucideIcon }[] = [
  { id: 'home', label: 'Home page', description: 'Homepage banner and common questions', icon: Home },
  { id: 'services', label: 'Services', description: 'Service pages and details', icon: Briefcase },
  { id: 'guides', label: 'Parent guides', description: 'Guides, pictures and visibility', icon: BookOpen },
  { id: 'callback', label: 'Call back form', description: 'Questions and answer choices', icon: Phone },
  { id: 'contact', label: 'Contact and footer', description: 'Business details and footer text', icon: Contact },
  { id: 'logo', label: 'Logo and tagline', description: 'Brand images and name', icon: Image },
  { id: 'layout', label: 'Page layout', description: 'Section order and visibility', icon: Layout },
  { id: 'privacy', label: 'Privacy policy', description: 'Policy dates and contact details', icon: Shield },
]
const HOME_LABELS: Record<string, string> = {
  hero: 'Hero banner (always shown)',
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
type HomeDraft = Omit<SiteContent['home'], 'faqs'> & { faqs: ServiceTextCard[] }
type CallbackDraft = Omit<CallbackContent, 'fundingOptions' | 'serviceOptions' | 'ageOptions' | 'callTimeOptions'> & {
  fundingOptions: string
  serviceOptions: string
  ageOptions: string
  callTimeOptions: string
}
type Drafts = {
  site: { phone: string; whatsapp: string; whatsappMessage: string; email: string; address: string; hours: string; facebook: string; instagram: string; abn: string; city: string; description: string }
  home: HomeDraft
  footer: SiteContent['footer']
  brand: SiteContent['brand']
  privacy: PrivacyContent
  layout: Layout
  callback: CallbackDraft
  services: SvcDraft[]
}

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v))

function draftSnapshot(draft: Drafts, tab: EditorTab) {
  switch (tab) {
    case 'home': return JSON.stringify(draft.home)
    case 'services': return JSON.stringify(draft.services.map(({ saved: _saved, ...service }) => service))
    case 'callback': return JSON.stringify(draft.callback)
    case 'privacy': return JSON.stringify(draft.privacy)
    case 'layout': return JSON.stringify(draft.layout)
    case 'logo': return JSON.stringify(draft.brand)
    case 'contact': return JSON.stringify({ site: draft.site, footer: draft.footer })
    case 'guides': return ''
  }
}

function EditorPanel({ id, title, description, open, error, onToggle, children }: {
  id: string
  title: string
  description: string
  open: boolean
  error?: string
  onToggle: () => void
  children: ReactNode
}) {
  const bodyId = `editor-panel-${id}`
  return (
    <section className="admin-editor-panel">
      <button type="button" className="admin-editor-panel-toggle" aria-expanded={open} aria-controls={bodyId} onClick={onToggle}>
        <span>
          <span className="admin-editor-panel-title">{title}</span>
          <span className="admin-editor-panel-description">{description}</span>
        </span>
        <ChevronDown className={open ? 'is-open' : ''} size={21} aria-hidden="true" />
      </button>
      {open && (
        <div id={bodyId} className="admin-editor-panel-body">
          {error && <p className="admin-editor-panel-error" role="alert">{error}</p>}
          {children}
        </div>
      )}
    </section>
  )
}

type OptionGroup = 'service' | 'age' | 'funding' | 'callTime'
const OPTION_IMAGES: Record<OptionGroup, Record<string, string>> = {
  service: {
    'speech pathology': 'speech-pathology-icon.svg',
    'occupational therapy': 'occupational-therapy-icon.svg',
    'sensory gym': 'sensory-gym-icon.svg',
    'functional nutrition': 'functional-nutrition-icon.svg',
    'more than one': 'more-than-one.svg',
    'not sure yet': 'not-sure.svg',
  },
  age: {
    'under 3': 'age-under-3.svg',
    '3 to 5': 'age-3-5.svg',
    '6 to 8': 'age-6-8.svg',
    '9 to 12': 'age-9-12.svg',
    '13 or over': 'age-13-or-over.svg',
  },
  funding: {
    'self-managed ndis': 'fund-self.svg',
    'plan-managed ndis': 'fund-plan.svg',
    'applying for the ndis': 'fund-applying.svg',
    'private, or not sure': 'fund-private.svg',
  },
  callTime: {
    morning: 'call-morning.svg',
    afternoon: 'call-afternoon.svg',
    anytime: 'call-anytime.svg',
  },
}

function OptionEditor({ group, value, maxLength, onChange }: {
  group: OptionGroup
  value: string
  maxLength: number
  onChange: (value: string) => void
}) {
  const options = value.split('\n')
  const count = options.filter((option) => option.trim()).length
  const imageFor = (option: string) => {
    const key = option.trim().toLowerCase().replace(/[–—]/g, '-').replace(/\s+/g, ' ')
    const lookup = group === 'age' && /^3\s*-\s*5$/.test(key) ? '3 to 5' : key
    return `/images/${OPTION_IMAGES[group][lookup] ?? 'not-sure.svg'}`
  }
  const update = (index: number, nextValue: string) => {
    const next = [...options]
    next[index] = nextValue
    if (next.join('\n').length <= maxLength) onChange(next.join('\n'))
  }
  const move = (index: number, direction: -1 | 1) => {
    const nextIndex = index + direction
    if (nextIndex < 0 || nextIndex >= options.length) return
    const next = [...options]
    ;[next[index], next[nextIndex]] = [next[nextIndex], next[index]]
    onChange(next.join('\n'))
  }
  const add = () => {
    const next = [...options, '']
    if (next.join('\n').length <= maxLength) onChange(next.join('\n'))
  }

  return (
    <div className="admin-option-editor">
      <p className="admin-option-count">{count} {count === 1 ? 'answer' : 'answers'}</p>
      <ul className="admin-option-list">
        {options.map((option, index) => (
          <li className="admin-option-row" key={`${index}-${group}`}>
            <img src={imageFor(option)} alt="" />
            <input
              className="admin-field-control"
              value={option}
              maxLength={maxLength}
              aria-label={`Answer ${index + 1}`}
              onChange={(event) => update(index, event.target.value)}
            />
            <button type="button" className="admin-icon-button" aria-label={`Move answer ${index + 1} up`} disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp size={17} /></button>
            <button type="button" className="admin-icon-button" aria-label={`Move answer ${index + 1} down`} disabled={index === options.length - 1} onClick={() => move(index, 1)}><ArrowDown size={17} /></button>
            <button type="button" className="admin-icon-button is-remove" aria-label={`Remove answer ${index + 1}`} disabled={options.length === 1} onClick={() => onChange(options.filter((_, i) => i !== index).join('\n'))}><Trash2 size={17} /></button>
          </li>
        ))}
      </ul>
      <button type="button" className="admin-add-button" onClick={add}><Plus size={16} aria-hidden="true" /> Add an answer</button>
      <p className="admin-field-hint">New or unrecognised answers use the not-sure picture. Maximum {maxLength} characters total.</p>
    </div>
  )
}

function toDrafts(c: SiteContent): Drafts {
  return {
    site: {
      phone: c.site.phone, whatsapp: c.site.whatsapp, whatsappMessage: c.site.whatsappMessage, email: c.site.email, address: c.site.address,
      hours: c.site.hours.join('\n'), facebook: c.site.social.facebook, instagram: c.site.social.instagram,
      abn: c.site.abn, city: c.site.city, description: c.site.description,
    },
    home: {
      ...c.home,
      faqs: c.home.faqs.map((faq) => ({ title: faq.question, text: faq.answer })),
    },
    footer: { ...c.footer },
    brand: { ...c.brand },
    privacy: { ...c.privacy },
    layout: clone(c.layout),
    callback: {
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
    <label className="admin-field">
      <span className="admin-field-label">{label}</span>
      <div>
        {textarea
          ? <textarea rows={rows} maxLength={max} className={input} value={value} onChange={(e) => onChange(e.target.value)} />
          : <input maxLength={max} disabled={disabled} className={`${input}${disabled ? ' is-disabled' : ''}`} value={value} onChange={(e) => onChange(e.target.value)} />}
      </div>
      {hint && <span className="admin-field-hint">{hint}</span>}
    </label>
  )
}

function Select({ label, value, options, onChange }: { label: string; value: string; options: [string, string][]; onChange: (v: string) => void }) {
  return (
    <label className="admin-field">
      <span className="admin-field-label">{label}</span>
      <select className={input} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </label>
  )
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="admin-toggle">
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="admin-toggle-track" aria-hidden="true" />
      <span>{label}</span>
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
  const btn = 'admin-icon-button'
  return (
    <ul className="admin-order-list">
      {order.map((id, i) => (
        <li key={id} className="admin-order-row">
          <span className={`admin-order-label${showVisibility && hidden.includes(id) ? ' is-hidden' : ''}`}>{labels[id] ?? id}</span>
          <button type="button" className={btn} disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move ${labels[id] ?? id} up`}><ArrowUp size={18} /></button>
          <button type="button" className={btn} disabled={i === order.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${labels[id] ?? id} down`}><ArrowDown size={18} /></button>
          {showVisibility && (
            <button type="button" className={btn} disabled={locked.includes(id)} onClick={() => toggle(id)} aria-label={`${hidden.includes(id) ? 'Show' : 'Hide'} ${labels[id] ?? id}`}>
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
      <p className="admin-field-label">{label}</p>
      <div className="admin-image-field">
        {value
          ? <img src={value} alt="" onError={(e) => { e.currentTarget.style.opacity = '0.2' }} onLoad={(e) => { e.currentTarget.style.opacity = '1' }} className={`admin-image-preview ${previewClass}`} />
          : <div className="admin-image-empty">No image</div>}
        <div className="admin-image-actions">
          <label className="admin-upload-button">
            {busy ? <Loader2 size={16} className="animate-spin" /> : <ImageUp size={16} />}
            {busy ? 'Uploading…' : 'Upload image'}
            <input type="file" accept={accept} className="admin-file-input" aria-label={`Upload ${label}`} onChange={pick} disabled={busy} />
          </label>
          <button type="button" onClick={() => onChange(fallback)} className="admin-small-link">{fallbackLabel}</button>
        </div>
      </div>
      <p className="admin-field-hint">{note}</p>
      {err && <p className="admin-editor-panel-error" role="alert">{err}</p>}
    </div>
  )
}

function CardsEditor({ label, cards, onChange, titleLabel = 'Title', textLabel = 'Description' }: {
  label: string; cards: ServiceTextCard[]; onChange: (cards: ServiceTextCard[]) => void; titleLabel?: string; textLabel?: string
}) {
  return (
    <fieldset className="admin-cards-editor">
      <legend>{label}</legend>
      {cards.map((card, index) => (
        <div key={index} className="admin-card-editor">
          <div className="admin-card-editor-heading">
            <p>{label} {index + 1}</p>
            <button type="button" onClick={() => onChange(cards.filter((_, i) => i !== index))} className="admin-small-link">
              <Trash2 size={13} /> Remove
            </button>
          </div>
          <Field label={titleLabel} max={120} value={card.title} onChange={(v) => onChange(cards.map((x, i) => i === index ? { ...x, title: v } : x))} />
          <Field label={textLabel} textarea rows={3} max={600} value={card.text} onChange={(v) => onChange(cards.map((x, i) => i === index ? { ...x, text: v } : x))} />
        </div>
      ))}
      <button type="button" onClick={() => onChange([...cards, { title: '', text: '' }])} className="admin-add-button">
        <Plus size={15} /> Add {label.toLowerCase()}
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
  const [baseline, setBaseline] = useState<Record<EditorTab, string> | null>(null)
  const [tab, setTab] = useState<EditorTab>('home')
  const [guidesDirty, setGuidesDirty] = useState(false)
  const [sel, setSel] = useState('')
  const [openPanels, setOpenPanels] = useState<string[]>(DEFAULT_OPEN_PANELS)
  const [panelErrors, setPanelErrors] = useState<Record<string, string>>({})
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
  const googleNeedsUpdate = !!meta.data && meta.data.lastEdit > (meta.data.publishedAt ? new Date(meta.data.publishedAt).getTime() : 0)
  const unsavedTabs = d && baseline
    ? TAB_IDS.filter((id) => baseline[id] !== draftSnapshot(d, id))
    : []
  const hasUnsavedChanges = unsavedTabs.length > 0 || guidesDirty
  const activeTabHasChanges = unsavedTabs.includes(tab)

  useEffect(() => {
    const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'
    document.head.appendChild(m)
    return () => { m.remove() }
  }, [])
  useEffect(() => {
    if (!isFetched || d) return
    const initial = toDrafts(content)
    setD(initial)
    setBaseline(Object.fromEntries(TAB_IDS.map((id) => [id, draftSnapshot(initial, id)])) as Record<EditorTab, string>)
  }, [isFetched, content, d])
  useEffect(() => {
    if (!hasUnsavedChanges) return
    const warnBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', warnBeforeUnload)
    return () => window.removeEventListener('beforeunload', warnBeforeUnload)
  }, [hasUnsavedChanges])

  if (session.isLoading) return <p className="p-6">Loading…</p>
  if (!session.data) return <Navigate to="/admin/login" replace />
  if (!d) return <p className="p-6">Loading content…</p>

  const uid = session.data.user.id
  const defaults = toDrafts(mergeContent({}))
  const cur = d.services.find((s) => s.key === sel) ?? d.services[0]
  const isOccupationalTherapy = cur.slug === 'occupational-therapy'
  const isSensoryGym = cur.slug === 'sensory-gym'
  const isSpeechPathology = cur.slug === 'speech-pathology'
  const isFunctionalNutrition = cur.slug === 'functional-nutrition'
  const usesGenericServicePage = !isOccupationalTherapy && !isSensoryGym && !isSpeechPathology && !isFunctionalNutrition
  const activeTab = CONTENT_TABS.find((item) => item.id === tab) ?? CONTENT_TABS[0]

  async function run(
    fn: () => Promise<void>,
    done = "Saved. It's live on your website.",
    savedDraft: Drafts | null = d,
    savedTab: EditorTab = tab,
  ) {
    setBusy(true)
    setStatus(null)
    setPanelErrors({})
    try {
      await fn()
      await Promise.all([qc.invalidateQueries({ queryKey: ['site-content'] }), qc.invalidateQueries({ queryKey: ['publish-meta'] })])
      if (savedDraft) {
        setBaseline((previous) => previous ? { ...previous, [savedTab]: draftSnapshot(savedDraft, savedTab) } : previous)
      }
      setStatus({ ok: true, msg: done })
    } catch (error) {
      setStatus({ ok: false, msg: error instanceof Error ? error.message : 'Could not save.' })
    } finally {
      setBusy(false)
    }
  }
  const fail = (msg: string, panelId?: string) => {
    setStatus({ ok: false, msg })
    if (panelId) {
      setPanelErrors((previous) => ({ ...previous, [panelId]: msg }))
      setOpenPanels((previous) => previous.includes(panelId) ? previous : [...previous, panelId])
    }
  }
  async function publish() {
    if (hasUnsavedChanges) {
      setPubMsg({ ok: false, msg: 'Save your changes before updating Google.' })
      return
    }
    setPubBusy(true); setPubMsg(null)
    try {
      await publishSite()
      await qc.invalidateQueries({ queryKey: ['publish-meta'] })
      setPubMsg({ ok: true, msg: 'Publishing started. It usually finishes in about a minute.' })
    } catch (error) { setPubMsg({ ok: false, msg: error instanceof Error ? error.message : 'Could not start publishing.' }) }
    finally { setPubBusy(false) }
  }

  function switchTab(nextTab: EditorTab) {
    if (nextTab === tab) return
    if (tab === 'guides' && guidesDirty && !window.confirm('You have unsaved guide changes. Leave without saving them?')) return
    if (unsavedTabs.length > 0 && !window.confirm('You have unsaved changes. Switch sections and keep those changes unsaved?')) return
    if (tab === 'guides') setGuidesDirty(false)
    setTab(nextTab)
    setStatus(null)
    setPanelErrors({})
  }
  function beforeNavigate() {
    return !hasUnsavedChanges || window.confirm('You have unsaved changes. Leave the editor and lose them?')
  }
  function togglePanel(id: string) {
    setOpenPanels((previous) => previous.includes(id) ? previous.filter((panel) => panel !== id) : [...previous, id])
  }
  const editorPanel = (id: string, title: string, description: string, children: ReactNode) => (
    <EditorPanel
      key={id}
      id={id}
      title={title}
      description={description}
      open={openPanels.includes(id)}
      error={panelErrors[id]}
      onToggle={() => togglePanel(id)}
    >
      {children}
    </EditorPanel>
  )
  const answerSummary = (value: string) => {
    const count = value.split('\n').filter((answer) => answer.trim()).length
    return `${count} ${count === 1 ? 'answer' : 'answers'}`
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
    setD({ ...d!, services: [...d!.services, draft] })
    setSel(key)
    setStatus(null)
    setOpenPanels((previous) => previous.includes('service-name') ? previous : [...previous, 'service-name'])
  }
  function removeService() {
    if (d!.services.length <= 1) return fail('Keep at least one service.', 'service-list')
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
      if (!s.nav.trim()) return fail('Every service needs a name.', 'service-name')
      if (!slugOk(s.slug)) return fail(`"${s.nav}": the web address must use lowercase letters, numbers and hyphens, and cannot be one of: ${RESERVED_SLUGS.join(', ')}.`, 'service-name')
    }
    if (new Set(list.map((s) => s.slug)).size !== list.length) return fail('Two services share the same web address.', 'service-name')
    if (!list.some((s) => s.visible)) return fail('At least one service must be visible.', 'service-list')
    const hasIncompleteBenefits = list.some((s) => s.benefits.some((card) => (card.title.trim() || card.text.trim()) && (!card.title.trim() || !card.text.trim())))
    const hasIncompleteSteps = list.some((s) => s.steps.some((card) => (card.title.trim() || card.text.trim()) && (!card.title.trim() || !card.text.trim())))
    const hasIncompleteFaqs = list.some((s) => s.faqs.some((card) => (card.title.trim() || card.text.trim()) && (!card.title.trim() || !card.text.trim())))
    if (hasIncompleteBenefits) return fail('Complete or remove each started benefit card before saving.', 'service-benefits')
    if (hasIncompleteSteps) return fail('Complete or remove each started step before saving.', 'service-benefits')
    if (hasIncompleteFaqs) return fail('Complete or remove each started question and answer before saving.', 'service-questions')
    return run(async () => {
      await saveSection('services', list.map((s) => ({
        serviceDefaultsVersion: SERVICE_DEFAULTS_VERSION,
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
  function saveHome() {
    const hasIncompleteFaqs = d!.home.faqs.some((faq) => (faq.title.trim() || faq.text.trim()) && (!faq.title.trim() || !faq.text.trim()))
    if (hasIncompleteFaqs) return fail('Complete or remove each started question and answer before saving.', 'home-faqs')
    const home = {
      ...d!.home,
      faqs: d!.home.faqs.map((faq) => ({ question: faq.title.trim(), answer: faq.text.trim() })),
    }
    return run(() => saveSection('home', home, uid))
  }
  const saveLayout = () => run(() => saveSection('layout', d.layout, uid))
  const saveBrand = () => run(() => saveSection('brand', d.brand, uid))
  const savePrivacy = () => run(() => saveSection('privacy', d.privacy, uid))
  function saveCallback() {
    const c = d!.callback
    const optionFields = ['fundingOptions', 'serviceOptions', 'ageOptions', 'callTimeOptions'] as const
    const optionPanels = {
      fundingOptions: 'callback-funding',
      serviceOptions: 'callback-service',
      ageOptions: 'callback-age',
      callTimeOptions: 'callback-time',
    } as const
    const options = Object.fromEntries(optionFields.map((key) => [
      key,
      c[key].split('\n').map((line) => line.trim()).filter(Boolean),
    ])) as Pick<CallbackContent, typeof optionFields[number]>
    for (const key of optionFields) {
      const answers = options[key]
      if (!answers.length) return fail('Each callback question needs at least one answer choice.', optionPanels[key])
      if (new Set(answers.map((answer) => answer.toLowerCase())).size !== answers.length) {
        return fail('Answer choices must be unique within each question.', optionPanels[key])
      }
    }
    const labels: [string, string][] = [
      [c.serviceQuestion, 'callback-service'],
      [c.ageQuestion, 'callback-age'],
      [c.fundingQuestion, 'callback-funding'],
      [c.callTimeQuestion, 'callback-time'],
      [c.nameLabel, 'callback-contact'],
      [c.phoneLabel, 'callback-contact'],
      [c.suburbLabel, 'callback-contact'],
      [c.emailLabel, 'callback-contact'],
    ]
    const missingLabel = labels.find(([label]) => !label.trim())
    if (missingLabel) return fail('Every callback question and contact field needs a label.', missingLabel[1])
    return run(() => saveSection('callback', { ...c, ...options }, uid))
  }
  function saveContact() {
    const s = d!.site
    const ok = (v: string) => !v || v.startsWith('https://')
    if (!ok(s.facebook) || !ok(s.instagram)) return fail('Social links must start with https://', 'contact-social')
    const wa = s.whatsapp.replace(/\D/g, '')
    if (s.whatsapp.trim() && wa.length < 8) return fail('WhatsApp number must be digits only, with country code, e.g. 61412345678', 'contact-details')
    if (!s.whatsappMessage.trim()) return fail('Enter a WhatsApp message.', 'contact-details')
    if (!d!.footer.firstNationsAcknowledgement.trim()) return fail('Enter the First Nations acknowledgement.', 'contact-footer')
    return run(async () => {
      await saveSection('site', {
        phone: s.phone, whatsapp: wa, whatsappMessage: s.whatsappMessage.trim(), email: s.email, address: s.address, abn: s.abn, city: s.city, description: s.description,
        hours: s.hours.split('\n').map((x) => x.trim()).filter(Boolean),
        social: { facebook: s.facebook, instagram: s.instagram },
      }, uid)
      await saveSection('footer', d!.footer, uid)
    })
  }
  function reset(keys: string[], apply: () => void, what: string, resetDraft: Drafts) {
    if (!window.confirm(`Reset ${what} to the original settings? This cannot be undone.`)) return
    return run(async () => { for (const k of keys) await resetSection(k); apply() }, "Saved. It's live on your website.", resetDraft)
  }

  const saveActions: Record<EditorTab, () => void> = {
    guides: () => {},
    home: saveHome,
    services: saveServices,
    callback: saveCallback,
    privacy: savePrivacy,
    layout: saveLayout,
    logo: saveBrand,
    contact: saveContact,
  }
  const resetActions: Record<EditorTab, () => void> = {
    guides: () => {},
    home: () => {
      const next = { ...d, home: defaults.home }
      return reset(['home'], () => setD(next), 'the home page text and images', next)
    },
    services: () => {
      const next = { ...d, services: clone(defaults.services) }
      return reset(['services'], () => { setD(next); setSel('') }, 'all services (added services are removed)', next)
    },
    callback: () => {
      const next = { ...d, callback: defaults.callback }
      return reset(['callback'], () => setD(next), 'the callback form questions and choices', next)
    },
    privacy: () => {
      const next = { ...d, privacy: defaults.privacy }
      return reset(['privacy'], () => setD(next), 'the Privacy Policy contact details', next)
    },
    layout: () => {
      const next = { ...d, layout: clone(defaults.layout) }
      return reset(['layout'], () => setD(next), 'the page layout', next)
    },
    logo: () => {
      const next = { ...d, brand: defaults.brand }
      return reset(['brand'], () => setD(next), 'the logo and tagline settings', next)
    },
    contact: () => {
      const next = { ...d, site: defaults.site, footer: defaults.footer }
      return reset(['site', 'footer'], () => setD(next), 'contact details and footer text', next)
    },
  }

  return (
    <AdminShell active="content" beforeNavigate={beforeNavigate}>
      <Seo title={`Site content | ${SITE.name}`} description={`Private site content editor for ${SITE.name}.`} path="/admin/content" />
      <main id="main" className="admin-content-editor mx-auto max-w-6xl px-4 pt-8">
        <header className="admin-content-heading">
          <h1>Site content</h1>
          <p>Choose an area to update the words, images, services or layout shown on your website.</p>
        </header>
        {isError && <p className="admin-content-error" role="alert">Saved content could not be loaded. Check that content.sql has been run in Supabase. Defaults are shown.</p>}

        <section className="admin-google-strip" aria-label="Search engine update">
          <div>
            <h2>Update Google</h2>
            <p>Visitors see saved edits straight away. Update Google for search results and link previews.</p>
            <p className="admin-google-date">
              {meta.data?.publishedAt
                ? `Last updated ${new Date(meta.data.publishedAt).toLocaleString('en-AU', { dateStyle: 'medium', timeStyle: 'short' })}`
                : 'Google has not been updated yet.'}
            </p>
            {meta.isError && <p className="admin-content-error" role="alert">Could not load the last Google update date.</p>}
            {pubMsg && <p className={`admin-google-message${pubMsg.ok ? '' : ' is-error'}`} role={pubMsg.ok ? 'status' : 'alert'}>{pubMsg.msg}</p>}
          </div>
          <button type="button" onClick={publish} disabled={pubBusy} className={`admin-google-button${googleNeedsUpdate ? ' is-dirty' : ''}`}>
            {pubBusy ? <Loader2 size={17} className="animate-spin" aria-hidden="true" /> : <Rocket size={17} aria-hidden="true" />}
            {pubBusy ? 'Updating…' : 'Update Google'}
          </button>
        </section>

        <div className="admin-content-layout">
          <nav aria-label="Site content sections" className="admin-content-tabs">
            {CONTENT_TABS.map(({ id, label, description, icon: Icon }) => (
              <button
                key={id}
                type="button"
                aria-pressed={tab === id}
                aria-controls="content-settings-panel"
                onClick={() => switchTab(id)}
                className={`admin-content-tab${tab === id ? ' is-active' : ''}`}
              >
                <Icon size={20} aria-hidden="true" />
                <span><strong>{label}</strong><small>{description}</small></span>
              </button>
            ))}
          </nav>

          <section id="content-settings-panel" aria-label={activeTab.label} className="admin-content-settings">
            <header className="admin-content-panel-heading">
              <h2>{activeTab.label}</h2>
              <p>{activeTab.description}</p>
            </header>
            {tab === 'guides' && <GuideEditor userId={uid} onDirtyChange={setGuidesDirty} />}
            {tab === 'home' && (
              <>
                {editorPanel('home-top', 'Top banner', 'Headline, supporting line and main picture',
                  <>
                    <Field label="Headline" max={120} value={d.home.headline} onChange={(v) => setD({ ...d, home: { ...d.home, headline: v } })} />
                    <Field label="Supporting line" textarea rows={3} max={300} value={d.home.subline} onChange={(v) => setD({ ...d, home: { ...d.home, subline: v } })} />
                    <ImageField label="Main picture" folder="hero" fallback={HOME_DEFAULTS.heroImage} value={d.home.heroImage} onChange={(v) => setD({ ...d, home: { ...d.home, heroImage: v } })} />
                    <Field label="Describe the picture" hint="Read aloud by screen readers." value={d.home.heroAlt} onChange={(v) => setD({ ...d, home: { ...d.home, heroAlt: v } })} />
                    <section className="admin-home-preview" aria-label="How it will look">
                      <h3>How it will look</h3>
                      <div className="admin-home-preview-banner">
                        <div><strong>{d.home.headline || 'Your headline'}</strong><p>{d.home.subline || 'Your supporting line'}</p></div>
                        <img src={d.home.heroImage || HOME_DEFAULTS.heroImage} alt={d.home.heroAlt} />
                      </div>
                    </section>
                  </>,
                )}
                {editorPanel('home-faqs', 'Common questions', 'Questions and answers shown on the homepage',
                  <CardsEditor
                    label="Question"
                    titleLabel="Question"
                    textLabel="Answer"
                    cards={d.home.faqs}
                    onChange={(faqs) => setD({ ...d, home: { ...d.home, faqs } })}
                  />,
                )}
              </>
            )}

          {tab === 'services' && (
            <>
              {editorPanel('service-list', 'Your services', 'Picture, name, order and visibility',
                <>
                  <ul className="admin-service-list">
                    {d.services.map((service, index) => (
                      <li key={service.key} className={service.key === cur.key ? 'is-selected' : ''}>
                        <button type="button" className="admin-service-select" aria-pressed={service.key === cur.key} onClick={() => { setSel(service.key); setStatus(null) }}>
                          <img src={service.image || '/images/not-sure.svg'} alt="" />
                          <span>{service.nav}</span>
                          {!service.saved && <small>New</small>}
                        </button>
                        <button type="button" className="admin-icon-button" disabled={index === 0} onClick={() => moveSvc(index, -1)} aria-label={`Move ${service.nav} up`}><ArrowUp size={17} /></button>
                        <button type="button" className="admin-icon-button" disabled={index === d.services.length - 1} onClick={() => moveSvc(index, 1)} aria-label={`Move ${service.nav} down`}><ArrowDown size={17} /></button>
                        <button type="button" className="admin-icon-button" onClick={() => setD({ ...d, services: d.services.map((item) => item.key === service.key ? { ...item, visible: !item.visible } : item) })} aria-label={`${service.visible ? 'Hide' : 'Show'} ${service.nav}`}>
                          {service.visible ? <Eye size={17} /> : <EyeOff size={17} />}
                        </button>
                      </li>
                    ))}
                  </ul>
                  <button type="button" onClick={addService} className="admin-add-button"><Plus size={16} aria-hidden="true" /> Add a service</button>
                </>,
              )}
              {editorPanel('service-name', 'Name and colour', `Editing ${cur.nav}`,
                <>
                  <Field label="Name" max={60} value={cur.nav} onChange={onNavChange} />
                  <Field label="Web address" max={60} disabled={cur.saved} value={cur.slug} onChange={(v) => updCur({ slug: v.toLowerCase() })}
                    hint={cur.saved ? `Locked after saving: /${cur.slug}. Changing it would break existing links.` : `Lowercase letters, numbers and hyphens. The page will be at /${cur.slug}`} />
                  <div className="admin-field">
                    <span className="admin-field-label">Colour</span>
                    <div className="admin-colour-options">
                      {PALETTE.map((colour) => (
                        <button key={colour} type="button" aria-label={`${colour} colour`} aria-pressed={cur.accent === colour} onClick={() => updCur({ accent: colour })} className={`admin-colour-option${cur.accent === colour ? ' is-selected' : ''}`} style={{ background: colour }} />
                      ))}
                    </div>
                  </div>
                  <button type="button" onClick={removeService} className="admin-small-link is-danger"><Trash2 size={14} aria-hidden="true" /> Remove this service</button>
                </>,
              )}
              {editorPanel('service-top', 'Top of the page',
                isSpeechPathology ? 'Picture used on the page and in service links' : 'Page heading, introduction and picture',
                <>
                {!isSpeechPathology && <Field label="Heading" max={120} value={cur.h1} onChange={(v) => updCur({ h1: v })} />}
                {!isSpeechPathology && <Field label="Introduction" textarea max={400} value={cur.intro} onChange={(v) => updCur({ intro: v })} />}
                {usesGenericServicePage && <Field label="Main points" textarea rows={5} max={800} hint="One point per line." value={cur.points} onChange={(v) => updCur({ points: v })} />}
                <ImageField label={isOccupationalTherapy || usesGenericServicePage ? 'Picture' : 'Picture used in service links'} folder={`services/${cur.slug || 'service'}`} fallback={defaults.services.find((item) => item.slug === cur.slug)?.image ?? ''}
                    fallbackLabel={defaults.services.some((item) => item.slug === cur.slug) ? 'Use the default picture' : 'Remove picture'} value={cur.image} onChange={(v) => updCur({ image: v })} />
                {!isSpeechPathology && <Field label="Describe the picture" hint="Read aloud by screen readers." value={cur.imageAlt} onChange={(v) => updCur({ imageAlt: v })} />}
                </>,
              )}
              {editorPanel('service-help', 'What we can help with',
                isSensoryGym ? 'Reassurance and activities' : isSpeechPathology ? 'Reassurance and section information' : 'Reassurance and page content',
                <>
                  {!isSpeechPathology && <Field label="Short reassurance" max={160} value={cur.reassurance} onChange={(v) => updCur({ reassurance: v })} />}
                  {(isOccupationalTherapy || usesGenericServicePage) && <Field label="Highlights" textarea rows={3} max={500} hint="One short highlight per line." value={cur.trust} onChange={(v) => updCur({ trust: v })} />}
                  {!isSensoryGym && <Field label="Section heading" max={120} value={cur.helpTitle} onChange={(v) => updCur({ helpTitle: v })} />}
                  {!isSensoryGym && <Field label="Introduction" textarea rows={2} max={300} value={cur.helpIntro} onChange={(v) => updCur({ helpIntro: v })} />}
                  {(isSensoryGym || isFunctionalNutrition || usesGenericServicePage) && <Field label="Help list" textarea rows={5} max={1000} hint="One point per line. If left blank, the existing main points are used." value={cur.help} onChange={(v) => updCur({ help: v })} />}
                </>,
              )}
              {(isOccupationalTherapy || usesGenericServicePage) && editorPanel('service-benefits', 'Benefits and steps', 'Both section headings and their cards',
                <>
                  <Field label="Benefits heading" max={120} value={cur.benefitsTitle} onChange={(v) => updCur({ benefitsTitle: v })} />
                  <CardsEditor label="Benefit" cards={cur.benefits} onChange={(benefits) => updCur({ benefits })} />
                  <Field label="Steps heading" max={120} value={cur.stepsTitle} onChange={(v) => updCur({ stepsTitle: v })} />
                  <CardsEditor label="Step" cards={cur.steps} onChange={(steps) => updCur({ steps })} />
                </>,
              )}
              {isFunctionalNutrition && editorPanel('service-benefits', 'Section heading', 'Heading above the food illustration',
                <Field label="Heading" max={120} value={cur.benefitsTitle} onChange={(v) => updCur({ benefitsTitle: v })} />,
              )}
              {editorPanel('service-questions', 'Questions parents ask',
                isSensoryGym || isSpeechPathology ? 'Questions and answers' : 'Heading, questions and answers',
                <>
                  {!isSensoryGym && !isSpeechPathology && <Field label="Heading" max={120} value={cur.faqsTitle} onChange={(v) => updCur({ faqsTitle: v })} />}
                  <CardsEditor label="Question" titleLabel="Question" textLabel="Answer" cards={cur.faqs} onChange={(faqs) => updCur({ faqs })} />
                </>,
              )}
              {editorPanel('service-google', 'How it looks on Google', 'Search title and description',
                <>
                  <Field label="Search title" hint="Shown in Google and the browser tab." max={70} value={cur.title} onChange={(v) => updCur({ title: v })} />
                  <Field label="Search description" textarea rows={2} max={170} value={cur.description} onChange={(v) => updCur({ description: v })} />
                </>,
              )}
            </>
          )}

          {tab === 'callback' && (
            <>
              {editorPanel('callback-service', 'Question 1', `What would you like help with? · ${answerSummary(d.callback.serviceOptions)}`,
                <>
                  <Field label="Question" max={160} value={d.callback.serviceQuestion} onChange={(serviceQuestion) => setD({ ...d, callback: { ...d.callback, serviceQuestion } })} />
                  <OptionEditor group="service" value={d.callback.serviceOptions} maxLength={1000} onChange={(serviceOptions) => setD({ ...d, callback: { ...d.callback, serviceOptions } })} />
                </>,
              )}
              {editorPanel('callback-age', 'Question 2', `How old is your child? · ${answerSummary(d.callback.ageOptions)}`,
                <>
                  <Field label="Question" max={160} value={d.callback.ageQuestion} onChange={(ageQuestion) => setD({ ...d, callback: { ...d.callback, ageQuestion } })} />
                  <OptionEditor group="age" value={d.callback.ageOptions} maxLength={800} onChange={(ageOptions) => setD({ ...d, callback: { ...d.callback, ageOptions } })} />
                </>,
              )}
              {editorPanel('callback-funding', 'Question 3', `How will you pay for support? · ${answerSummary(d.callback.fundingOptions)}`,
                <>
                  <Field label="Question" max={160} value={d.callback.fundingQuestion} onChange={(fundingQuestion) => setD({ ...d, callback: { ...d.callback, fundingQuestion } })} />
                  <OptionEditor group="funding" value={d.callback.fundingOptions} maxLength={800} onChange={(fundingOptions) => setD({ ...d, callback: { ...d.callback, fundingOptions } })} />
                </>,
              )}
              {editorPanel('callback-time', 'Question 4', `When should we call? · ${answerSummary(d.callback.callTimeOptions)}`,
                <>
                  <Field label="Question" max={160} value={d.callback.callTimeQuestion} onChange={(callTimeQuestion) => setD({ ...d, callback: { ...d.callback, callTimeQuestion } })} />
                  <OptionEditor group="callTime" value={d.callback.callTimeOptions} maxLength={600} onChange={(callTimeOptions) => setD({ ...d, callback: { ...d.callback, callTimeOptions } })} />
                </>,
              )}
              {editorPanel('callback-contact', 'Contact details', 'Labels shown on the call back form',
                <div className="admin-field-grid">
                  <Field label="Name" max={80} value={d.callback.nameLabel} onChange={(v) => setD({ ...d, callback: { ...d.callback, nameLabel: v } })} />
                  <Field label="Phone" max={80} value={d.callback.phoneLabel} onChange={(v) => setD({ ...d, callback: { ...d.callback, phoneLabel: v } })} />
                  <Field label="Suburb" max={80} value={d.callback.suburbLabel} onChange={(v) => setD({ ...d, callback: { ...d.callback, suburbLabel: v } })} />
                  <Field label="Email" max={80} value={d.callback.emailLabel} onChange={(v) => setD({ ...d, callback: { ...d.callback, emailLabel: v } })} />
                </div>,
              )}
            </>
          )}

          {tab === 'privacy' && (
            <>
              {editorPanel('privacy-details', 'Privacy policy details', 'Effective date and contact information',
                <>
                  <Field label="Effective date" max={100} value={d.privacy.effectiveDate} onChange={(v) => setD({ ...d, privacy: { ...d.privacy, effectiveDate: v } })} />
                  <Field label="Privacy phone" max={50} value={d.privacy.phone} onChange={(v) => setD({ ...d, privacy: { ...d.privacy, phone: v } })} />
                  <Field label="Privacy email" max={150} value={d.privacy.email} onChange={(v) => setD({ ...d, privacy: { ...d.privacy, email: v } })} />
                  <Field label="Countries where information may be held" textarea rows={2} max={300} value={d.privacy.overseasCountries} onChange={(v) => setD({ ...d, privacy: { ...d.privacy, overseasCountries: v } })} />
                  <Field label="Postal address or PO box" textarea rows={3} max={300} value={d.privacy.postalAddress} onChange={(v) => setD({ ...d, privacy: { ...d.privacy, postalAddress: v } })} />
                </>,
              )}
            </>
          )}

          {tab === 'layout' && (
            <>
              {editorPanel('layout-home', 'Home page', 'Section order, visibility and banner picture position',
                <>
                  <p className="admin-panel-hint">Use the arrows to reorder sections. The top banner is always shown.</p>
                  <SectionList order={d.layout.home.order} hidden={d.layout.home.hidden} labels={HOME_LABELS} locked={['hero']}
                    onChange={(order, hidden) => setLayout((layout) => { layout.home.order = order; layout.home.hidden = hidden })} />
                  <Select label="Banner picture" value={d.layout.home.heroImage} onChange={(v) => setLayout((layout) => { layout.home.heroImage = v as Layout['home']['heroImage'] })}
                    options={[['right', 'Right'], ['left', 'Left'], ['none', 'None']]} />
                </>,
              )}
              {editorPanel('layout-services', 'Service pages', 'Banner picture and section order',
                <>
                  <Toggle label="Show the top picture" checked={d.layout.servicePage.banner} onChange={(v) => setLayout((layout) => { layout.servicePage.banner = v })} />
                  <SectionList order={d.layout.servicePage.order} hidden={d.layout.servicePage.hidden} labels={SERVICE_LABELS}
                    onChange={(order, hidden) => setLayout((layout) => { layout.servicePage.order = order; layout.servicePage.hidden = hidden })} />
                </>,
              )}
              {editorPanel('layout-careers', 'Careers', 'Show or hide each role',
                <>
                  {careers.roles.map((role) => (
                    <Toggle key={role.id} label={role.name} checked={!d.layout.careers.hiddenRoles.includes(role.id)}
                      onChange={(visible) => setLayout((layout) => {
                        layout.careers.hiddenRoles = visible
                          ? layout.careers.hiddenRoles.filter((id) => id !== role.id)
                          : [...layout.careers.hiddenRoles, role.id]
                      })} />
                  ))}
                  <p className="admin-panel-hint">If every role is hidden, the roles section is hidden too.</p>
                </>,
              )}
              {editorPanel('layout-menu', 'Menu', 'Link order and contact or intake visibility',
                <>
                  <Toggle label="Show the contact bar" checked={d.layout.header.topBar} onChange={(v) => setLayout((layout) => { layout.header.topBar = v })} />
                  <p className="admin-panel-hint">Use the arrows to change the menu link order on desktop and phone.</p>
                  <SectionList order={d.layout.header.navOrder} hidden={[]} labels={HEADER_LABELS} showVisibility={false}
                    onChange={(order) => setLayout((layout) => { layout.header.navOrder = order })} />
                  <Toggle label="Show the Intake form link" checked={d.layout.header.intakeButton} onChange={(v) => setLayout((layout) => { layout.header.intakeButton = v })} />
                </>,
              )}
              {editorPanel('layout-footer', 'Footer', 'Choose which footer sections are shown',
                <>
                  <Toggle label="Services links" checked={d.layout.footer.services} onChange={(v) => setLayout((layout) => { layout.footer.services = v })} />
                  <Toggle label="About links" checked={d.layout.footer.about} onChange={(v) => setLayout((layout) => { layout.footer.about = v })} />
                  <Toggle label="Contact details" checked={d.layout.footer.contact} onChange={(v) => setLayout((layout) => { layout.footer.contact = v })} />
                  <Toggle label="Copyright and ABN" checked={d.layout.footer.bottomBar} onChange={(v) => setLayout((layout) => { layout.footer.bottomBar = v })} />
                </>,
              )}
            </>
          )}

          {tab === 'logo' && (
            <>
              {editorPanel('logo-picture', 'Logo', 'Picture and size',
                <>
                  <ImageField label="Logo" folder="logo" fallback="" fallbackLabel="Remove logo" uploader={uploadLogo} accept="image/png,image/webp,image/jpeg,image/svg+xml,.svg"
                    previewClass="admin-logo-preview"
                    note="PNG with a transparent background works best (also WebP, JPG or SVG). Resized to 800px wide. SVG images are converted to PNG."
                    value={d.brand.logo} onChange={(v) => setD({ ...d, brand: { ...d.brand, logo: v } })} />
                  <Select label="Size" value={d.brand.logoSize} onChange={(v) => setD({ ...d, brand: { ...d.brand, logoSize: v as SiteContent['brand']['logoSize'] } })}
                    options={[['small', 'Small'], ['medium', 'Medium'], ['large', 'Large']]} />
                </>,
              )}
              {editorPanel('logo-name', 'Name and tagline', 'Tagline and business name visibility',
                <>
                  <Field label="Tagline" max={80} hint="Shown under the business name in the header. Leave blank to hide it."
                    value={d.brand.tagline} onChange={(v) => setD({ ...d, brand: { ...d.brand, tagline: v } })} />
                  <Toggle label="Show the business name next to the logo" checked={d.brand.showName} onChange={(v) => setD({ ...d, brand: { ...d.brand, showName: v } })} />
                </>,
              )}
            </>
          )}

          {tab === 'contact' && (
            <>
              {editorPanel('contact-details', 'Contact details', 'Phone, WhatsApp, email, location and opening hours',
                <>
                  <div className="admin-field-grid">
                    <Field label="Phone" max={30} value={d.site.phone} onChange={(v) => setD({ ...d, site: { ...d.site, phone: v } })} />
                    <Field label="WhatsApp number" hint="Digits only with country code, e.g. 61412345678" max={20} value={d.site.whatsapp} onChange={(v) => setD({ ...d, site: { ...d.site, whatsapp: v } })} />
                    <Field label="Email" max={120} value={d.site.email} onChange={(v) => setD({ ...d, site: { ...d.site, email: v } })} />
                    <Field label="City or suburb" max={60} value={d.site.city} onChange={(v) => setD({ ...d, site: { ...d.site, city: v } })} />
                  </div>
                  <Field label="WhatsApp message" textarea rows={7} max={2000} hint="This message opens in WhatsApp. Surround text with underscores for italics, and avoid asking for health information."
                    value={d.site.whatsappMessage} onChange={(v) => setD({ ...d, site: { ...d.site, whatsappMessage: v } })} />
                  <Field label="Opening hours" textarea rows={4} max={300} hint="One line per row. The first line also appears in the top bar." value={d.site.hours} onChange={(v) => setD({ ...d, site: { ...d.site, hours: v } })} />
                </>,
              )}
              {editorPanel('contact-business', 'Business details', 'ABN, address and short description',
                <>
                  <Field label="ABN" max={30} value={d.site.abn} onChange={(v) => setD({ ...d, site: { ...d.site, abn: v } })} />
                  <Field label="Address" max={200} value={d.site.address} onChange={(v) => setD({ ...d, site: { ...d.site, address: v } })} />
                  <Field label="Short description" textarea rows={2} max={200} value={d.site.description} onChange={(v) => setD({ ...d, site: { ...d.site, description: v } })} />
                </>,
              )}
              {editorPanel('contact-social', 'Social media', 'Facebook and Instagram links',
                <>
                  <Field label="Facebook link" hint="Starts with https://. Leave blank to hide." max={200} value={d.site.facebook} onChange={(v) => setD({ ...d, site: { ...d.site, facebook: v } })} />
                  <Field label="Instagram link" hint="Starts with https://. Leave blank to hide." max={200} value={d.site.instagram} onChange={(v) => setD({ ...d, site: { ...d.site, instagram: v } })} />
                </>,
              )}
              {editorPanel('contact-footer', 'Footer', 'First Nations acknowledgement',
                <>
                  <Field label="First Nations acknowledgement" textarea rows={5} max={1000}
                    value={d.footer.firstNationsAcknowledgement} onChange={(v) => setD({ ...d, footer: { ...d.footer, firstNationsAcknowledgement: v } })} />
                </>,
              )}
            </>
          )}
          </section>
        </div>

        {tab !== 'guides' && <footer className="admin-content-savebar" aria-live="polite">
          <div>
            {status && <p className={status.ok ? 'is-success' : 'is-error'} role={status.ok ? 'status' : 'alert'}>{status.msg}</p>}
            {!status && activeTabHasChanges && <p>You have changes to save</p>}
          </div>
          <button type="button" className="admin-save-button" disabled={busy || !activeTabHasChanges} onClick={() => saveActions[tab]()}>
            {busy ? <Loader2 size={17} className="animate-spin" aria-hidden="true" /> : null}
            {busy ? 'Saving…' : 'Save changes'}
          </button>
          <button type="button" className="admin-reset-link" disabled={busy} onClick={() => resetActions[tab]()}><RotateCcw size={14} aria-hidden="true" /> Reset to original</button>
        </footer>}
      </main>
    </AdminShell>
  )
}
