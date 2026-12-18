import { useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, Navigate } from 'react-router-dom'
import { ArrowLeft, ExternalLink, ImageUp, Loader2, RotateCcw, Rocket } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { SITE } from '../config'
import base from '../content.json'
import { mergeContent, publishSite, resetSection, saveSection, uploadImage, useContentQuery, HOME_DEFAULTS, type SiteContent } from '../lib/content'
import { useIdleSignOut } from './useIdleSignOut'

const input = 'w-full rounded-lg border border-ink/20 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand'

type SvcDraft = { nav: string; title: string; description: string; h1: string; intro: string; points: string; image: string; imageAlt: string }
type Drafts = {
  site: { phone: string; whatsapp: string; email: string; address: string; hours: string; facebook: string; instagram: string; abn: string; city: string; description: string }
  home: { headline: string; subline: string; heroImage: string; heroAlt: string }
  footer: { ctaHeadline: string; ctaText: string }
  services: Record<string, SvcDraft>
}

function toDrafts(c: SiteContent): Drafts {
  return {
    site: {
      phone: c.site.phone, whatsapp: c.site.whatsapp, email: c.site.email, address: c.site.address,
      hours: c.site.hours.join('\n'), facebook: c.site.social.facebook, instagram: c.site.social.instagram,
      abn: c.site.abn, city: c.site.city, description: c.site.description,
    },
    home: { ...c.home },
    footer: { ...c.footer },
    services: Object.fromEntries(c.services.map((s) => [s.slug, {
      nav: s.nav, title: s.title, description: s.description, h1: s.h1, intro: s.intro,
      points: s.points.join('\n'), image: s.image, imageAlt: s.imageAlt,
    }])),
  }
}

function Field({ label, value, onChange, textarea, rows = 3, max = 200, hint }: {
  label: string; value: string; onChange: (v: string) => void; textarea?: boolean; rows?: number; max?: number; hint?: string
}) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      <div className="mt-1 font-normal">
        {textarea
          ? <textarea rows={rows} maxLength={max} className={input} value={value} onChange={(e) => onChange(e.target.value)} />
          : <input maxLength={max} className={input} value={value} onChange={(e) => onChange(e.target.value)} />}
      </div>
      {hint && <span className="mt-1 block text-xs font-normal text-brand/60">{hint}</span>}
    </label>
  )
}

function ImageField({ label, value, fallback, folder, onChange }: {
  label: string; value: string; fallback: string; folder: string; onChange: (url: string) => void
}) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setBusy(true); setErr('')
    try { onChange(await uploadImage(file, folder)) }
    catch (x: any) { setErr(x?.message ?? 'Upload failed') }
    finally { setBusy(false) }
  }
  return (
    <div>
      <p className="text-sm font-semibold">{label}</p>
      <div className="mt-2 flex flex-wrap items-center gap-4">
        <img src={value} alt="" onError={(e) => { e.currentTarget.style.opacity = '0.2' }} onLoad={(e) => { e.currentTarget.style.opacity = '1' }} className="h-24 w-36 rounded-lg bg-ink/10 object-cover" />
        <div className="space-y-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white">
            {busy ? <Loader2 size={16} className="animate-spin" /> : <ImageUp size={16} />}
            {busy ? 'Uploading…' : 'Upload image'}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={pick} disabled={busy} />
          </label>
          <button type="button" onClick={() => onChange(fallback)} className="block text-xs underline">Use the default image</button>
        </div>
      </div>
      <p className="mt-1 text-xs text-brand/60">JPG, PNG or WebP. Resized automatically, and photo location data is removed. Click Save to publish.</p>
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
  const [tab, setTab] = useState<'home' | 'services' | 'contact'>('home')
  const [slug, setSlug] = useState(base[0].slug)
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
  async function run(fn: () => Promise<void>, done = 'Saved. Your changes are live.') {
    setBusy(true); setStatus(null)
    try { await fn(); await Promise.all([qc.invalidateQueries({ queryKey: ['site-content'] }), qc.invalidateQueries({ queryKey: ['publish-meta'] })]); setStatus({ ok: true, msg: done }) }
    catch (e: any) { setStatus({ ok: false, msg: e?.message ?? 'Could not save' }) }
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
  const defaults = toDrafts(mergeContent({}))
  const tabs = [['home', 'Home page'], ['services', 'Services'], ['contact', 'Contact and footer']] as const
  const svc = d.services[slug]
  const up = (k: keyof SvcDraft) => (v: string) => setD({ ...d, services: { ...d.services, [slug]: { ...svc, [k]: v } } })

  function saveHome() { return run(() => saveSection('home', d!.home, uid)) }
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
  function saveServices() {
    return run(() => saveSection('services', Object.fromEntries(Object.entries(d!.services).map(([k, v]) => [k, {
      ...v, points: v.points.split('\n').map((x) => x.trim()).filter(Boolean),
    }])), uid))
  }
  function reset(keys: string[], apply: () => void, what: string) {
    if (!window.confirm(`Reset ${what} to the original text and images? This cannot be undone.`)) return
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
    <div className="min-h-screen bg-mist font-body text-brand">
      <header className="border-b border-ink/10">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link to="/admin" className="inline-flex items-center gap-1 text-sm font-semibold hover:underline"><ArrowLeft size={16} /> Enquiries</Link>
          <a href="/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold hover:underline">View site <ExternalLink size={14} /></a>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="font-display text-3xl font-bold">Site content</h1>
        <p className="mt-1 text-brand/70">Edit the text and images shown on the public website.</p>
        {isError && <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Saved content could not be loaded. Check that content.sql has been run in Supabase. Defaults are shown.</p>}

        <section className="mt-6 rounded-2xl border border-ink/10 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="flex items-center gap-2 font-display text-lg font-bold"><Rocket size={18} /> Publish to search engines</h2>
              <p className="mt-1 max-w-lg text-sm text-brand/70">
                Visitors see your edits straight away. Publishing rebuilds the site so Google and link previews pick up the new wording too.
              </p>
              <p className="mt-2 text-xs font-semibold">
                {dirty ? <span className="text-amber-700">Changes not published yet</span> : <span className="text-green-700">Up to date</span>}
                {meta.data?.publishedAt && <span className="font-normal text-brand/60"> · Last published {new Date(meta.data.publishedAt).toLocaleString('en-AU', { dateStyle: 'medium', timeStyle: 'short' })}</span>}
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
            <SaveBar onSave={saveHome} onReset={() => reset(['home'], () => setD({ ...d, home: defaults.home }), 'the home page')} />
          </>)}

          {tab === 'services' && (<>
            <div className="flex flex-wrap gap-2">
              {base.map((b) => (
                <button key={b.slug} onClick={() => { setSlug(b.slug); setStatus(null) }}
                  className="rounded-full border px-3 py-1.5 text-sm font-semibold"
                  style={{ borderColor: b.accent, background: slug === b.slug ? b.accent : 'transparent', color: slug === b.slug ? '#fff' : undefined }}>
                  {d.services[b.slug].nav}
                </button>
              ))}
            </div>
            <Field label="Name (menu and cards)" max={60} value={svc.nav} onChange={up('nav')} />
            <Field label="Page heading" max={120} value={svc.h1} onChange={up('h1')} />
            <Field label="Introduction" textarea max={400} value={svc.intro} onChange={up('intro')} />
            <Field label="Bullet points" textarea rows={5} max={800} hint="One point per line." value={svc.points} onChange={up('points')} />
            <ImageField label="Service image" folder={`services/${slug}`} fallback={base.find((b) => b.slug === slug)!.image} value={svc.image} onChange={up('image')} />
            <Field label="Image description" hint="Read aloud by screen readers." value={svc.imageAlt} onChange={up('imageAlt')} />
            <Field label="Search result title" hint="Shown in Google and the browser tab." max={70} value={svc.title} onChange={up('title')} />
            <Field label="Search result description" textarea rows={2} max={170} value={svc.description} onChange={up('description')} />
            <SaveBar onSave={saveServices} onReset={() => reset(['services'], () => setD({ ...d, services: defaults.services }), 'all service pages')} />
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

        <p className="mt-6 text-xs text-brand/60">Changes appear on the live site straight away. Use Publish site above to refresh what search engines and link previews see.</p>
      </main>
    </div>
  )
}
