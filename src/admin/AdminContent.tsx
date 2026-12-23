import { useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, Navigate } from 'react-router-dom'
import {
  ArrowDown, ArrowLeft, ArrowUp, ExternalLink, Eye, EyeOff, ImageUp, Loader2, Plus, Rocket, RotateCcw, Trash2,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { SITE } from '../config'
import {
  BRAND_DEFAULTS, HOME_DEFAULTS, RESERVED_SLUGS, mergeContent, publishSite, resetSection, saveSection, slugOk, slugify, uploadImage, uploadLogo,
  useContentQuery, type SiteContent,
} from '../lib/content'
import { useIdleSignOut } from './useIdleSignOut'

const input = 'w-full rounded-lg border border-ink/20 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand'
const PALETTE = ['#0e7490', '#0d9488', '#65a30d', '#f59e0b', '#e11d48']
const HOME_LABELS: Record<string, string> = { hero: 'Hero banner (always shown)', about: 'About block', services: 'Service cards' }
const SERVICE_LABELS: Record<string, string> = { points: 'Key points checklist', enquiry: 'Enquiry form', others: 'Links to other services' }

type SvcDraft = {
  key: string; slug: string; saved: boolean; nav: string; title: string; description: string; h1: string; intro: string
  points: string; image: string; imageAlt: string; accent: string; visible: boolean
}
type Layout = SiteContent['layout']
type Drafts = {
  site: { phone: string; whatsapp: string; email: string; address: string; hours: string; facebook: string; instagram: string; abn: string; city: string; description: string }
  home: SiteContent['home']
  footer: SiteContent['footer']
  brand: SiteContent['brand']
  layout: Layout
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
    layout: clone(c.layout),
    services: c.allServices.map((s) => ({
      key: s.slug, slug: s.slug, saved: true, nav: s.nav, title: s.title, description: s.description, h1: s.h1, intro: s.intro,
      points: s.points.join('\n'), image: s.image, imageAlt: s.imageAlt, accent: s.accent, visible: s.visible,
    })),
  }
}

function Field({ label, value, onChange, textarea, rows = 3, max = 200, hint, disabled }: {
  label: string; value: string; onChange: (v: string) => void; textarea?: boolean; rows?: number; max?: number; hint?: string; disabled?: boolean
}) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      <div className="mt-1 font-normal">
        {textarea
          ? <textarea rows={rows} maxLength={max} className={input} value={value} onChange={(e) => onChange(e.target.value)} />
          : <input maxLength={max} disabled={disabled} className={`${input} disabled:bg-ink/5`} value={value} onChange={(e) => onChange(e.target.value)} />}
      </div>
      {hint && <span className="mt-1 block text-xs font-normal text-ink/60">{hint}</span>}
    </label>
  )
}

function Select({ label, value, options, onChange }: { label: string; value: string; options: [string, string][]; onChange: (v: string) => void }) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      <select className={`${input} mt-1 font-normal`} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </label>
  )
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-3 text-sm font-semibold">
      <input type="checkbox" className="h-4 w-4" checked={checked} onChange={(e) => onChange(e.target.checked)} /> {label}
    </label>
  )
}

function SectionList({ order, hidden, labels, locked = [], onChange }: {
  order: string[]; hidden: string[]; labels: Record<string, string>; locked?: string[]; onChange: (order: string[], hidden: string[]) => void
}) {
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir
    if (j < 0 || j >= order.length) return
    const o = [...order];[o[i], o[j]] = [o[j], o[i]]
    onChange(o, hidden)
  }
  const toggle = (id: string) => onChange(order, hidden.includes(id) ? hidden.filter((h) => h !== id) : [...hidden, id])
  const btn = 'rounded-full p-1.5 hover:bg-mist disabled:opacity-30'
  return (
    <ul className="divide-y divide-ink/10 rounded-xl border border-ink/10">
      {order.map((id, i) => (
        <li key={id} className="flex items-center gap-1 px-3 py-2">
          <span className={`flex-1 text-sm font-semibold ${hidden.includes(id) ? 'text-ink/40 line-through' : ''}`}>{labels[id] ?? id}</span>
          <button type="button" className={btn} disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up"><ArrowUp size={16} /></button>
          <button type="button" className={btn} disabled={i === order.length - 1} onClick={() => move(i, 1)} aria-label="Move down"><ArrowDown size={16} /></button>
          <button type="button" className={btn} disabled={locked.includes(id)} onClick={() => toggle(id)} aria-label={hidden.includes(id) ? 'Show' : 'Hide'}>
            {hidden.includes(id) ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </li>
      ))}
    </ul>
  )
}

function ImageField({ label, value, fallback, fallbackLabel = 'Use the default image', folder, onChange, uploader = uploadImage, previewClass = 'bg-ink/10 object-cover', accept = 'image/jpeg,image/png,image/webp', note = 'JPG, PNG or WebP. Resized automatically, and photo location data is removed. Click Save to publish.' }: {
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
      <p className="text-sm font-semibold">{label}</p>
      <div className="mt-2 flex flex-wrap items-center gap-4">
        {value
          ? <img src={value} alt="" onError={(e) => { e.currentTarget.style.opacity = '0.2' }} onLoad={(e) => { e.currentTarget.style.opacity = '1' }} className={`h-24 w-36 rounded-lg ${previewClass}`} />
          : <div className="flex h-24 w-36 items-center justify-center rounded-lg bg-ink/10 text-xs text-ink/50">No image</div>}
        <div className="space-y-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white">
            {busy ? <Loader2 size={16} className="animate-spin" /> : <ImageUp size={16} />}
            {busy ? 'Uploading…' : 'Upload image'}
            <input type="file" accept={accept} className="hidden" onChange={pick} disabled={busy} />
          </label>
          <button type="button" onClick={() => onChange(fallback)} className="block text-xs underline">{fallbackLabel}</button>
        </div>
      </div>
      <p className="mt-1 text-xs text-ink/60">{note}</p>
      {err && <p className="mt-1 text-xs font-semibold text-red-700">{err}</p>}
    </div>
  )
}

export default function AdminContent() {
  useIdleSignOut(30)
  const qc = useQueryClient()
  const { content, isFetched, isError } = useContentQuery()
  const session = useQuery({ queryKey: ['session'], queryFn: async () => (await supabase?.auth.getSession())?.data.session ?? null })
  const [d, setD] = useState<Drafts | null>(null)
  const [tab, setTab] = useState<'home' | 'services' | 'layout' | 'logo' | 'contact'>('home')
  const [sel, setSel] = useState('')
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
    document.head.appendChild(m); document.title = `Site content | ${SITE.name}`
    return () => { m.remove() }
  }, [])
  useEffect(() => { if (isFetched && !d) setD(toDrafts(content)) }, [isFetched, content, d])

  if (session.isLoading) return <p className="p-6">Loading…</p>
  if (!session.data) return <Navigate to="/admin/login" replace />
  if (!d) return <p className="p-6">Loading content…</p>

  const uid = session.data.user.id
  const defaults = toDrafts(mergeContent({}))
  const cur = d.services.find((s) => s.key === sel) ?? d.services[0]
  const tabs = [['home', 'Home page'], ['services', 'Services'], ['layout', 'Page layout'], ['logo', 'Logo and tagline'], ['contact', 'Contact and footer']] as const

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
    }
    setD({ ...d!, services: [...d!.services, draft] }); setSel(key); setStatus(null)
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
    return run(async () => {
      await saveSection('services', list.map((s) => ({
        slug: s.slug, nav: s.nav.trim(), title: s.title, description: s.description, h1: s.h1, intro: s.intro,
        points: s.points.split('\n').map((x) => x.trim()).filter(Boolean), image: s.image, imageAlt: s.imageAlt, accent: s.accent, visible: s.visible,
      })), uid)
      setD((p) => (p ? { ...p, services: p.services.map((s) => ({ ...s, saved: true })) } : p))
    })
  }

  // ----- other tabs -----
  const setLayout = (fn: (l: Layout) => void) => { const l = clone(d.layout); fn(l); setD({ ...d, layout: l }) }
  const saveHome = () => run(() => saveSection('home', d.home, uid))
  const saveLayout = () => run(() => saveSection('layout', d.layout, uid))
  const saveBrand = () => run(() => saveSection('brand', d.brand, uid))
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
      <button onClick={onSave} disabled={busy} className="rounded-full bg-brand px-6 py-2.5 font-semibold text-white disabled:opacity-50">{busy ? 'Saving…' : 'Save and publish'}</button>
      <button onClick={onReset} disabled={busy} className="inline-flex items-center gap-1 rounded-full border border-ink/25 px-4 py-2 text-sm font-semibold hover:bg-white"><RotateCcw size={14} /> Reset to defaults</button>
      {status && <span className={`text-sm font-semibold ${status.ok ? 'text-green-700' : 'text-red-700'}`}>{status.msg}</span>}
    </div>
  )

  return (
    <div className="min-h-screen bg-mist font-body text-ink">
      <header className="border-b border-ink/10">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link to="/admin" className="inline-flex items-center gap-1 text-sm font-semibold hover:underline"><ArrowLeft size={16} /> Enquiries</Link>
          <a href="/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold hover:underline">View site <ExternalLink size={14} /></a>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="font-display text-3xl font-bold">Site content</h1>
        <p className="mt-1 text-ink/70">Edit the text, images, services and layout of the public website.</p>
        {isError && <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Saved content could not be loaded. Check that content.sql has been run in Supabase. Defaults are shown.</p>}

        <section className="mt-6 rounded-2xl border border-ink/10 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="flex items-center gap-2 font-display text-lg font-bold"><Rocket size={18} /> Publish to search engines</h2>
              <p className="mt-1 max-w-lg text-sm text-ink/70">Visitors see your edits straight away. Publishing rebuilds the site so Google and link previews pick up the new wording too.</p>
              <p className="mt-2 text-xs font-semibold">
                {dirty ? <span className="text-amber-700">Changes not published yet</span> : <span className="text-green-700">Up to date</span>}
                {meta.data?.publishedAt && <span className="font-normal text-ink/60"> · Last published {new Date(meta.data.publishedAt).toLocaleString('en-AU', { dateStyle: 'medium', timeStyle: 'short' })}</span>}
              </p>
            </div>
            <button onClick={publish} disabled={pubBusy} className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-2.5 font-semibold text-white disabled:opacity-50">
              {pubBusy ? <Loader2 size={16} className="animate-spin" /> : <Rocket size={16} />} {pubBusy ? 'Starting…' : 'Publish site'}
            </button>
          </div>
          {pubMsg && <p className={`mt-3 text-sm font-semibold ${pubMsg.ok ? 'text-green-700' : 'text-red-700'}`}>{pubMsg.msg}</p>}
        </section>

        <div className="mt-6 flex flex-wrap gap-2">
          {tabs.map(([k, label]) => (
            <button key={k} onClick={() => { setTab(k); setStatus(null) }}
              className={`rounded-full border px-4 py-2 text-sm font-semibold ${tab === k ? 'border-brand bg-brand text-white' : 'border-ink/25 hover:bg-white'}`}>{label}</button>
          ))}
        </div>

        <section className="mt-6 space-y-5 rounded-2xl bg-white p-6 shadow-sm">
          {tab === 'home' && (<>
            <Field label="Headline" max={120} value={d.home.headline} onChange={(v) => setD({ ...d, home: { ...d.home, headline: v } })} />
            <Field label="Supporting line" textarea rows={3} max={300} value={d.home.subline} onChange={(v) => setD({ ...d, home: { ...d.home, subline: v } })} />
            <ImageField label="Hero image" folder="hero" fallback={HOME_DEFAULTS.heroImage} value={d.home.heroImage} onChange={(v) => setD({ ...d, home: { ...d.home, heroImage: v } })} />
            <Field label="Hero image description" hint="Read aloud by screen readers." value={d.home.heroAlt} onChange={(v) => setD({ ...d, home: { ...d.home, heroAlt: v } })} />
            <hr className="border-ink/10" />
            <h2 className="font-display text-lg font-bold">About block</h2>
            <p className="-mt-3 text-xs text-ink/60">Switch this block on in the Page layout tab.</p>
            <Field label="Heading" max={80} value={d.home.aboutHeading} onChange={(v) => setD({ ...d, home: { ...d.home, aboutHeading: v } })} />
            <Field label="Text" textarea rows={5} max={1500} hint="Leave a blank line between paragraphs." value={d.home.aboutBody} onChange={(v) => setD({ ...d, home: { ...d.home, aboutBody: v } })} />
            <ImageField label="Image (optional)" folder="about" fallback="" fallbackLabel="Remove image" value={d.home.aboutImage} onChange={(v) => setD({ ...d, home: { ...d.home, aboutImage: v } })} />
            <Field label="Image description" value={d.home.aboutAlt} onChange={(v) => setD({ ...d, home: { ...d.home, aboutAlt: v } })} />
            <SaveBar onSave={saveHome} onReset={() => reset(['home'], () => setD({ ...d, home: defaults.home }), 'the home page text and images')} />
          </>)}

          {tab === 'services' && (<>
            <p className="text-sm text-ink/70">The order here is the order in the menu, footer and cards. Hidden services keep their settings but disappear from the site.</p>
            <ul className="divide-y divide-ink/10 rounded-xl border border-ink/10">
              {d.services.map((s, i) => (
                <li key={s.key} className={`flex items-center gap-1 px-3 py-2 ${s.key === cur.key ? 'bg-mist' : ''}`}>
                  <button type="button" onClick={() => { setSel(s.key); setStatus(null) }} className="flex flex-1 items-center gap-3 text-left text-sm font-semibold">
                    <span className="h-3 w-3 rounded-full" style={{ background: s.accent }} />
                    <span className={s.visible ? '' : 'text-ink/40 line-through'}>{s.nav}</span>
                    {!s.saved && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-900">new</span>}
                  </button>
                  <button type="button" className="rounded-full p-1.5 hover:bg-white disabled:opacity-30" disabled={i === 0} onClick={() => moveSvc(i, -1)} aria-label="Move up"><ArrowUp size={16} /></button>
                  <button type="button" className="rounded-full p-1.5 hover:bg-white disabled:opacity-30" disabled={i === d.services.length - 1} onClick={() => moveSvc(i, 1)} aria-label="Move down"><ArrowDown size={16} /></button>
                  <button type="button" className="rounded-full p-1.5 hover:bg-white" onClick={() => setD({ ...d, services: d.services.map((x) => (x.key === s.key ? { ...x, visible: !x.visible } : x)) })} aria-label={s.visible ? 'Hide' : 'Show'}>
                    {s.visible ? <Eye size={16} /> : <EyeOff size={16} />}
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" onClick={addService} className="inline-flex items-center gap-2 rounded-full border border-brand px-4 py-2 text-sm font-semibold text-brand hover:bg-brand hover:text-white"><Plus size={16} /> Add a service</button>

            <hr className="border-ink/10" />
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold">Edit: {cur.nav}</h2>
              <button type="button" onClick={removeService} className="inline-flex items-center gap-1 rounded-full border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"><Trash2 size={14} /> Remove</button>
            </div>
            <Field label="Name (menu and cards)" max={60} value={cur.nav} onChange={onNavChange} />
            <Field label="Web address" max={60} disabled={cur.saved} value={cur.slug} onChange={(v) => updCur({ slug: v.toLowerCase() })}
              hint={cur.saved ? `Fixed once saved: /${cur.slug}. Changing it would break existing links.` : `Lowercase letters, numbers and hyphens. The page will be at /${cur.slug}`} />
            <label className="block text-sm font-semibold">Accent colour
              <div className="mt-1 flex items-center gap-3 font-normal">
                <input type="color" value={cur.accent} onChange={(e) => updCur({ accent: e.target.value })} className="h-10 w-14 cursor-pointer rounded border border-ink/20" />
                <input className={`${input} max-w-[9rem]`} maxLength={7} value={cur.accent} onChange={(e) => updCur({ accent: e.target.value })} />
                <span className="flex gap-1">{PALETTE.map((c) => <button key={c} type="button" aria-label={c} onClick={() => updCur({ accent: c })} className="h-6 w-6 rounded-full border border-white shadow" style={{ background: c }} />)}</span>
              </div>
            </label>
            <Field label="Page heading" max={120} value={cur.h1} onChange={(v) => updCur({ h1: v })} />
            <Field label="Introduction" textarea max={400} value={cur.intro} onChange={(v) => updCur({ intro: v })} />
            <Field label="Bullet points" textarea rows={5} max={800} hint="One point per line." value={cur.points} onChange={(v) => updCur({ points: v })} />
            <ImageField label="Service image" folder={`services/${cur.slug || 'service'}`} fallback={defaults.services.find((x) => x.slug === cur.slug)?.image ?? ''}
              fallbackLabel={defaults.services.some((x) => x.slug === cur.slug) ? 'Use the default image' : 'Remove image'} value={cur.image} onChange={(v) => updCur({ image: v })} />
            <Field label="Image description" hint="Read aloud by screen readers." value={cur.imageAlt} onChange={(v) => updCur({ imageAlt: v })} />
            <Field label="Search result title" hint="Shown in Google and the browser tab." max={70} value={cur.title} onChange={(v) => updCur({ title: v })} />
            <Field label="Search result description" textarea rows={2} max={170} value={cur.description} onChange={(v) => updCur({ description: v })} />
            <SaveBar onSave={saveServices} onReset={() => reset(['services'], () => { setD({ ...d, services: defaults.services }); setSel('') }, 'all services (added services are removed)')} />
          </>)}

          {tab === 'layout' && (<>
            <h2 className="font-display text-lg font-bold">Home page</h2>
            <p className="-mt-3 text-xs text-ink/60">Use the arrows to reorder sections and the eye to show or hide them.</p>
            <SectionList order={d.layout.home.order} hidden={d.layout.home.hidden} labels={HOME_LABELS} locked={['hero']}
              onChange={(order, hidden) => setLayout((l) => { l.home.order = order; l.home.hidden = hidden })} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Select label="Hero image position" value={d.layout.home.heroImage} onChange={(v) => setLayout((l) => { l.home.heroImage = v as Layout['home']['heroImage'] })}
                options={[['right', 'Right of the text'], ['left', 'Left of the text'], ['none', 'No image']]} />
              <Select label="Service cards per row" value={String(d.layout.home.serviceColumns)} onChange={(v) => setLayout((l) => { l.home.serviceColumns = Number(v) as 2 | 3 })}
                options={[['2', '2 columns'], ['3', '3 columns']]} />
            </div>

            <hr className="border-ink/10" />
            <h2 className="font-display text-lg font-bold">Service pages</h2>
            <Toggle label="Show the banner image at the top" checked={d.layout.servicePage.banner} onChange={(v) => setLayout((l) => { l.servicePage.banner = v })} />
            <SectionList order={d.layout.servicePage.order} hidden={d.layout.servicePage.hidden} labels={SERVICE_LABELS}
              onChange={(order, hidden) => setLayout((l) => { l.servicePage.order = order; l.servicePage.hidden = hidden })} />
            <Select label="Key points layout" value={String(d.layout.servicePage.pointColumns)} onChange={(v) => setLayout((l) => { l.servicePage.pointColumns = Number(v) as 1 | 2 })}
              options={[['2', 'Two columns'], ['1', 'One column']]} />

            <hr className="border-ink/10" />
            <h2 className="font-display text-lg font-bold">Header and footer</h2>
            <Toggle label="Show the top contact bar" checked={d.layout.header.topBar} onChange={(v) => setLayout((l) => { l.header.topBar = v })} />
            <Toggle label="Show the Intake form button in the menu" checked={d.layout.header.intakeButton} onChange={(v) => setLayout((l) => { l.header.intakeButton = v })} />
            <Toggle label="Show the call-to-action band in the footer" checked={d.layout.footer.ctaBand} onChange={(v) => setLayout((l) => { l.footer.ctaBand = v })} />
            <SaveBar onSave={saveLayout} onReset={() => reset(['layout'], () => setD({ ...d, layout: defaults.layout }), 'the page layout')} />
          </>)}

          {tab === 'logo' && (<>
            <p className="text-sm text-ink/70">Shown in the site header and footer, with an optional tagline under the name. If no logo is uploaded, the colour-bar mark and the business name are used.</p>
            <ImageField label="Logo" folder="logo" fallback="" fallbackLabel="Remove logo" uploader={uploadLogo} accept="image/png,image/webp,image/jpeg"
              previewClass="border border-ink/10 bg-white object-contain p-2"
              note="PNG with a transparent background works best (also WebP or JPG). Resized to 800px wide. SVG is not supported. Click Save to publish."
              value={d.brand.logo} onChange={(v) => setD({ ...d, brand: { ...d.brand, logo: v } })} />
            <ImageField label="Light version for the dark footer (optional)" folder="logo-light" fallback="" fallbackLabel="Remove light version" uploader={uploadLogo} accept="image/png,image/webp,image/jpeg"
              previewClass="bg-night object-contain p-2"
              note="A white or light-coloured version of your logo. If you skip this, your main logo is shown on a small white badge in the footer."
              value={d.brand.logoLight} onChange={(v) => setD({ ...d, brand: { ...d.brand, logoLight: v } })} />
            <Field label="Tagline" max={80} hint="Shown in small text under the business name in the header and footer. Leave blank to hide it."
              value={d.brand.tagline} onChange={(v) => setD({ ...d, brand: { ...d.brand, tagline: v } })} />
            <Select label="Logo size" value={d.brand.logoSize} onChange={(v) => setD({ ...d, brand: { ...d.brand, logoSize: v as SiteContent['brand']['logoSize'] } })}
              options={[['small', 'Small'], ['medium', 'Medium'], ['large', 'Large']]} />
            <Toggle label="Show the business name next to the logo" checked={d.brand.showName} onChange={(v) => setD({ ...d, brand: { ...d.brand, showName: v } })} />
            <p className="text-xs text-ink/60">Untick the name if your logo image already includes it.</p>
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
            <hr className="border-ink/10" />
            <h2 className="font-display text-lg font-bold">Footer call to action</h2>
            <Field label="Headline" max={100} value={d.footer.ctaHeadline} onChange={(v) => setD({ ...d, footer: { ...d.footer, ctaHeadline: v } })} />
            <Field label="Text" textarea rows={2} max={200} value={d.footer.ctaText} onChange={(v) => setD({ ...d, footer: { ...d.footer, ctaText: v } })} />
            <SaveBar onSave={saveContact} onReset={() => reset(['site', 'footer'], () => setD({ ...d, site: defaults.site, footer: defaults.footer }), 'contact details and footer text')} />
          </>)}
        </section>

        <p className="mt-6 text-xs text-ink/60">Changes appear on the live site straight away. Use Publish site above to refresh what search engines and link previews see.</p>
      </main>
    </div>
  )
}
