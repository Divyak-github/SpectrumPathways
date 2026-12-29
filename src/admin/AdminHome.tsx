import { useEffect, useMemo, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import {
  CalendarDays, Check, Clock, Copy, Download, Inbox, LogOut, Mail,
  MessageCircle, Phone, RefreshCw, Search, Sparkles,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useIdleSignOut } from './useIdleSignOut'
import { SITE } from '../config'
import staticServices from '../content.json'
import { useContent } from '../lib/content'
import Seo from '../components/Seo'

type Enquiry = {
  id: string; created_at: string; parent_name: string; email: string | null; phone: string
  child_age: string | null; concern: string | null; source: string | null
}

const SPECTRUM = ['#006553', '#00937E', '#7BBC86', '#F49401']
let svcList: { slug: string; nav: string; accent: string }[] = staticServices
const svc = (slug: string | null) => svcList.find((s) => s.slug === slug)
const sourceName = (slug: string | null) => slug === 'callback' ? 'Callback request' : svc(slug)?.nav ?? slug ?? ''

function ago(iso: string) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)} min ago`
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`
  if (s < 604800) return `${Math.floor(s / 86400)} d ago`
  return new Date(iso).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' })
}

// 0412 345 678 -> 61412345678, +61... -> 61..., already-international numbers are left alone
function waNumber(phone: string) {
  const d = phone.replace(/[^\d+]/g, '')
  if (d.startsWith('+')) return d.slice(1)
  if (d.startsWith('00')) return d.slice(2)
  if (d.startsWith('0')) return '61' + d.slice(1)
  return d
}

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?'
}

function exportCsv(rows: Enquiry[]) {
  const q = (v: string | null) => `"${(v ?? '').replace(/"/g, '""')}"`
  const head = 'Received,Name,Email,Phone,Child age,Service,Concern'
  const lines = rows.map((r) =>
    [q(new Date(r.created_at).toLocaleString('en-AU')), q(r.parent_name), q(r.email), q(r.phone), q(r.child_age), q(sourceName(r.source)), q(r.concern)].join(','))
  const blob = new Blob([[head, ...lines].join('\n')], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `enquiries-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(a.href)
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-sage bg-cream p-3 shadow-sm">
      <div className="flex items-center gap-1.5 text-xs text-green"><span className="text-teal">{icon}</span>{label}</div>
      <div className="mt-1 font-display text-2xl font-bold">{value}</div>
    </div>
  )
}

export default function AdminHome() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  useIdleSignOut(30)
  const { allServices } = useContent()
  svcList = allServices // keeps service names and colours in step with the editor
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<string>('all')
  const [copied, setCopied] = useState<string | null>(null)

  // keep the staff area out of search engines
  useEffect(() => {
    const m = document.createElement('meta')
    m.name = 'robots'; m.content = 'noindex'
    document.head.appendChild(m)
    return () => { m.remove() }
  }, [])

  const session = useQuery({
    queryKey: ['session'],
    queryFn: async () => (await supabase?.auth.getSession())?.data.session ?? null,
  })
  const rows = useQuery({
    queryKey: ['enquiries'],
    enabled: !!session.data,
    queryFn: async () => {
      const { data, error } = await supabase!.from('enquiries').select('*').order('created_at', { ascending: false })
      if (error) throw error
      return data as Enquiry[]
    },
  })

  const all = rows.data ?? []
  const stats = useMemo(() => {
    const midnight = new Date(); midnight.setHours(0, 0, 0, 0)
    const week = Date.now() - 7 * 86400000
    const counts: Record<string, number> = {}
    all.forEach((r) => { if (r.source) counts[r.source] = (counts[r.source] ?? 0) + 1 })
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]
    return {
      total: all.length,
      today: all.filter((r) => new Date(r.created_at) >= midnight).length,
      week: all.filter((r) => new Date(r.created_at).getTime() >= week).length,
      top: top ? sourceName(top[0]) : '–',
      counts,
    }
  }, [all])

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase()
    return all.filter((r) =>
      (filter === 'all' || r.source === filter) &&
      (!q || [r.parent_name, r.email, r.phone, r.concern, r.child_age].some((v) => (v ?? '').toLowerCase().includes(q))))
  }, [all, search, filter])

  if (session.isLoading) return <p className="p-6">Loading…</p>
  if (!session.data) return <Navigate to="/admin/login" replace />

  const signOut = async () => { await supabase?.auth.signOut(); qc.clear(); navigate('/admin/login') }
  const copy = (id: string, phone: string) => {
    navigator.clipboard?.writeText(phone)
    setCopied(id); setTimeout(() => setCopied(null), 1500)
  }

  return (
    <div className="min-h-screen bg-mist font-body text-ink">
      <Seo title={`Enquiries | ${SITE.name}`} description={`Private staff enquiries dashboard for ${SITE.name}.`} path="/admin" />
      <header className="sticky top-0 z-10 border-b border-sage bg-mist/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2 font-display text-lg font-bold">
            <span aria-hidden className="flex h-5 items-end gap-0.5">
              {SPECTRUM.map((c, i) => <span key={c} style={{ background: c, height: `${40 + i * 15}%` }} className="w-1 rounded-sm" />)}
            </span>
            {SITE.name} <span className="rounded-full bg-ink px-2 py-0.5 text-xs font-semibold text-cream">Admin</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-green sm:inline">{session.data.user.email}</span>
            <button onClick={signOut} className="inline-flex items-center gap-1 rounded-full border border-ink/25 px-3 py-1.5 font-semibold hover:bg-cream">
              <LogOut size={15} /> Sign out
            </button>
          </div>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-5xl px-4 py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-display text-3xl font-bold">Enquiries</h1>
              <nav aria-label="Admin sections" className="flex flex-wrap gap-2">
                <Link to="/admin/intake" className="rounded-full border border-ink/25 px-3 py-1 text-sm font-semibold hover:bg-cream">Intake forms</Link>
                <Link to="/admin/content" className="rounded-full border border-ink/25 px-3 py-1 text-sm font-semibold hover:bg-cream">Site content</Link>
              </nav>
            </div>
            <p className="text-green">Everything families have sent through the website.</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => rows.refetch()} className="inline-flex items-center gap-1 rounded-full border border-ink/25 px-3 py-1.5 text-sm font-semibold hover:bg-cream">
              <RefreshCw size={15} className={rows.isFetching ? 'animate-spin' : ''} /> Refresh
            </button>
            <button
              onClick={() => exportCsv(shown)}
              disabled={!shown.length}
              className="inline-flex items-center gap-1 rounded-full bg-brand px-3 py-1.5 text-sm font-semibold text-cream disabled:opacity-40"
            >
              <Download size={15} /> Export CSV
            </button>
          </div>
        </div>

        <section className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          <Stat icon={<Inbox size={14} />} label="Total" value={stats.total} />
          <Stat icon={<Sparkles size={14} />} label="Today" value={stats.today} />
          <Stat icon={<CalendarDays size={14} />} label="Last 7 days" value={stats.week} />
          <Stat icon={<Clock size={14} />} label="Most asked" value={<span className="text-base">{stats.top}</span>} />
        </section>

        <section className="mt-8 flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-teal" />
            <input
              value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, email, phone or concern"
              className="w-full rounded-full border border-ink/20 bg-cream py-2 pl-9 pr-4 focus:outline-none focus:ring-2 focus:ring-brand"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {[{ slug: 'all', nav: 'All', accent: '#006553' }, { slug: 'callback', nav: 'Callback requests', accent: '#00937E' }, ...allServices].map((s) => {
              const active = filter === s.slug
              const n = s.slug === 'all' ? stats.total : stats.counts[s.slug] ?? 0
              return (
                <button
                  key={s.slug} onClick={() => setFilter(s.slug)}
                  className="rounded-full border px-3 py-1.5 text-sm font-semibold transition"
                  style={{ borderColor: s.accent, background: active ? '#006553' : 'transparent', color: active ? '#FAF8F2' : undefined }}
                >
                  {s.nav} <span>{n}</span>
                </button>
              )
            })}
          </div>
        </section>

        {rows.isError && (
          <p className="mt-6 rounded-xl border border-sage bg-cream p-4 text-green">No access. Ask an admin to add your account to the admins table.</p>
        )}
        {rows.isLoading && (
          <ul className="mt-6 space-y-3">{[0, 1, 2].map((i) => <li key={i} className="h-24 animate-pulse rounded-2xl bg-cream" />)}</ul>
        )}
        {rows.isSuccess && !shown.length && (
          <div className="mt-10 rounded-2xl border border-dashed border-sage p-10 text-center">
            <Inbox className="mx-auto" />
            <p className="mt-2 font-semibold">{all.length ? 'No enquiries match your search.' : 'No enquiries yet.'}</p>
          </div>
        )}

        <ul className="mt-6 space-y-3">
          {shown.map((r) => {
            const s = svc(r.source)
            const accent = r.source === 'callback' ? '#00937E' : s?.accent ?? '#006553'
            return (
              <li key={r.id} className="rounded-2xl border border-sage bg-cream p-4 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 font-display font-bold text-cream" style={{ background: '#006553', borderColor: accent }}>
                      {initials(r.parent_name)}
                    </span>
                    <div>
                      <p className="font-display text-lg font-semibold leading-tight">{r.parent_name}</p>
                      <p className="text-sm text-green">{r.phone}{r.child_age ? ` · child ${r.child_age}` : ''}</p>
                      {r.email && <p className="text-sm text-green">{r.email}</p>}
                    </div>
                  </div>
                  <div className="text-right text-sm">
                    {r.source && <span className="rounded-full border px-2.5 py-1 text-xs font-semibold text-green" style={{ borderColor: accent }}>{sourceName(r.source)}</span>}
                    <p className="mt-1 text-green" title={new Date(r.created_at).toLocaleString('en-AU')}>{ago(r.created_at)}</p>
                  </div>
                </div>
                {r.concern && <p className="mt-3 whitespace-pre-wrap rounded-xl bg-mist p-3 text-sm">{r.concern}</p>}
                <div className="mt-3 flex flex-wrap gap-2 text-sm font-semibold">
                  <a href={`tel:${r.phone.replace(/[^\d+]/g, '')}`} className="inline-flex items-center gap-1 rounded-full border border-ink/25 px-3 py-1.5 hover:bg-mist"><Phone size={14} /> Call</a>
                  {r.email && <a href={`mailto:${r.email}`} className="inline-flex items-center gap-1 rounded-full border border-ink/25 px-3 py-1.5 hover:bg-mist"><Mail size={14} /> Email</a>}
                  <a
                    href={`https://wa.me/${waNumber(r.phone)}?text=${encodeURIComponent(`Hi ${r.parent_name.split(' ')[0]}, thanks for contacting ${SITE.name}.`)}`}
                    target="_blank" rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-orange bg-green px-3 py-1.5 text-cream"
                  ><MessageCircle size={14} className="text-orange" /> WhatsApp</a>
                  <button onClick={() => copy(r.id, r.phone)} className="inline-flex items-center gap-1 rounded-full border border-ink/25 px-3 py-1.5 hover:bg-mist">
                    {copied === r.id ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy number</>}
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      </main>
    </div>
  )
}
