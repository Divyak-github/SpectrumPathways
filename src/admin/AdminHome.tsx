import { useEffect, useMemo, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import {
  CalendarDays, Check, Clock, Copy, Download, Inbox, LogOut,
  MessageCircle, Phone, RefreshCw, Search, Sparkles,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useIdleSignOut } from './useIdleSignOut'
import { SITE } from '../config'
import staticServices from '../content.json'
import { useContent } from '../lib/content'

type Enquiry = {
  id: string; created_at: string; parent_name: string; phone: string
  child_age: string | null; concern: string | null; source: string | null
}

const SPECTRUM = ['#0e7490', '#0d9488', '#65a30d', '#f59e0b', '#e11d48']
let svcList: { slug: string; nav: string; accent: string }[] = staticServices
const svc = (slug: string | null) => svcList.find((s) => s.slug === slug)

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
  const head = 'Received,Name,Phone,Child age,Service,Concern'
  const lines = rows.map((r) =>
    [q(new Date(r.created_at).toLocaleString('en-AU')), q(r.parent_name), q(r.phone), q(r.child_age), q(svc(r.source)?.nav ?? r.source), q(r.concern)].join(','))
  const blob = new Blob([[head, ...lines].join('\n')], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `enquiries-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(a.href)
}

function Stat({ icon, label, value, accent }: { icon: React.ReactNode; label: string; value: React.ReactNode; accent: string }) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm" style={{ borderTop: `4px solid ${accent}` }}>
      <div className="flex items-center gap-2 text-sm text-ink/70"><span style={{ color: accent }}>{icon}</span>{label}</div>
      <div className="mt-2 font-display text-3xl font-bold">{value}</div>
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
    document.title = `Enquiries | ${SITE.name}`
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
      top: top ? svc(top[0])?.nav ?? top[0] : '–',
      counts,
    }
  }, [all])

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase()
    return all.filter((r) =>
      (filter === 'all' || r.source === filter) &&
      (!q || [r.parent_name, r.phone, r.concern, r.child_age].some((v) => (v ?? '').toLowerCase().includes(q))))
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
      <header className="sticky top-0 z-10 border-b border-ink/10 bg-mist/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2 font-display text-lg font-bold">
            <span aria-hidden className="flex h-5 items-end gap-0.5">
              {SPECTRUM.map((c, i) => <span key={c} style={{ background: c, height: `${40 + i * 15}%` }} className="w-1 rounded-sm" />)}
            </span>
            {SITE.name} <span className="rounded-full bg-ink px-2 py-0.5 text-xs font-semibold text-white">Admin</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-ink/70 sm:inline">{session.data.user.email}</span>
            <Link to="/admin/intake" className="font-semibold hover:underline">Intake forms</Link>
            <Link to="/admin/content" className="font-semibold hover:underline">Site content</Link>
            <button onClick={signOut} className="inline-flex items-center gap-1 rounded-full border border-ink/25 px-3 py-1.5 font-semibold hover:bg-white">
              <LogOut size={15} /> Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl font-bold">Enquiries</h1>
            <p className="text-ink/70">Everything families have sent through the website.</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => rows.refetch()} className="inline-flex items-center gap-1 rounded-full border border-ink/25 px-3 py-1.5 text-sm font-semibold hover:bg-white">
              <RefreshCw size={15} className={rows.isFetching ? 'animate-spin' : ''} /> Refresh
            </button>
            <button
              onClick={() => exportCsv(shown)}
              disabled={!shown.length}
              className="inline-flex items-center gap-1 rounded-full bg-brand px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-40"
            >
              <Download size={15} /> Export CSV
            </button>
          </div>
        </div>

        <section className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          <Stat icon={<Inbox size={16} />} label="Total" value={stats.total} accent="#0e7490" />
          <Stat icon={<Sparkles size={16} />} label="Today" value={stats.today} accent="#f59e0b" />
          <Stat icon={<CalendarDays size={16} />} label="Last 7 days" value={stats.week} accent="#65a30d" />
          <Stat icon={<Clock size={16} />} label="Most asked" value={<span className="text-xl">{stats.top}</span>} accent="#e11d48" />
        </section>

        <section className="mt-8 flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/50" />
            <input
              value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, phone or concern"
              className="w-full rounded-full border border-ink/20 bg-white py-2 pl-9 pr-4 focus:outline-none focus:ring-2 focus:ring-brand"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {[{ slug: 'all', nav: 'All', accent: '#14262b' }, ...allServices].map((s) => {
              const active = filter === s.slug
              const n = s.slug === 'all' ? stats.total : stats.counts[s.slug] ?? 0
              return (
                <button
                  key={s.slug} onClick={() => setFilter(s.slug)}
                  className="rounded-full border px-3 py-1.5 text-sm font-semibold transition"
                  style={{ borderColor: s.accent, background: active ? s.accent : 'transparent', color: active ? '#fff' : undefined }}
                >
                  {s.nav} <span className="opacity-70">{n}</span>
                </button>
              )
            })}
          </div>
        </section>

        {rows.isError && (
          <p className="mt-6 rounded-xl bg-red-50 p-4 text-red-800">No access. Ask an admin to add your account to the admins table.</p>
        )}
        {rows.isLoading && (
          <ul className="mt-6 space-y-3">{[0, 1, 2].map((i) => <li key={i} className="h-24 animate-pulse rounded-2xl bg-white" />)}</ul>
        )}
        {rows.isSuccess && !shown.length && (
          <div className="mt-10 rounded-2xl border border-dashed border-ink/25 p-10 text-center">
            <Inbox className="mx-auto" />
            <p className="mt-2 font-semibold">{all.length ? 'No enquiries match your search.' : 'No enquiries yet.'}</p>
          </div>
        )}

        <ul className="mt-6 space-y-3">
          {shown.map((r) => {
            const s = svc(r.source)
            const accent = s?.accent ?? '#14262b'
            return (
              <li key={r.id} className="rounded-2xl bg-white p-4 shadow-sm" style={{ borderLeft: `4px solid ${accent}` }}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full font-display font-bold text-white" style={{ background: accent }}>
                      {initials(r.parent_name)}
                    </span>
                    <div>
                      <p className="font-display text-lg font-semibold leading-tight">{r.parent_name}</p>
                      <p className="text-sm text-ink/70">{r.phone}{r.child_age ? ` · child ${r.child_age}` : ''}</p>
                    </div>
                  </div>
                  <div className="text-right text-sm">
                    {s && <span className="rounded-full px-2.5 py-1 text-xs font-semibold text-white" style={{ background: accent }}>{s.nav}</span>}
                    <p className="mt-1 text-ink/60" title={new Date(r.created_at).toLocaleString('en-AU')}>{ago(r.created_at)}</p>
                  </div>
                </div>
                {r.concern && <p className="mt-3 whitespace-pre-wrap rounded-xl bg-mist p-3 text-sm">{r.concern}</p>}
                <div className="mt-3 flex flex-wrap gap-2 text-sm font-semibold">
                  <a href={`tel:${r.phone.replace(/[^\d+]/g, '')}`} className="inline-flex items-center gap-1 rounded-full border border-ink/25 px-3 py-1.5 hover:bg-mist"><Phone size={14} /> Call</a>
                  <a
                    href={`https://wa.me/${waNumber(r.phone)}?text=${encodeURIComponent(`Hi ${r.parent_name.split(' ')[0]}, thanks for contacting ${SITE.name}.`)}`}
                    target="_blank" rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-full bg-glow px-3 py-1.5"
                  ><MessageCircle size={14} /> WhatsApp</a>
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
