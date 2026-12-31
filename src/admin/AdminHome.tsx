import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Navigate } from 'react-router-dom'
import {
  ArrowLeft, CalendarDays, Check, Clock, Copy, Download, Inbox, Mail,
  MessageCircle, Phone, RefreshCw, Search, Sparkles,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useIdleSignOut } from './useIdleSignOut'
import AdminShell from './AdminShell'
import { SITE } from '../config'
import staticServices from '../content.json'
import { useContent } from '../lib/content'
import Seo from '../components/Seo'

type Enquiry = {
  id: string
  created_at: string
  parent_name: string
  email: string | null
  phone: string
  child_age: string | null
  concern: string | null
  source: string | null
  called_at: string | null
}

type CallbackAnswers = Record<string, string>
type EnquiryTab = 'to-call' | 'called' | 'all'

let svcList: { slug: string; nav: string; accent: string }[] = staticServices

const sourceName = (slug: string | null) =>
  slug === 'callback' ? 'Callback request' : svcList.find((service) => service.slug === slug)?.nav ?? slug ?? ''

const serviceImages: Record<string, string> = {
  'speech-pathology': 'speech-pathology-icon.svg',
  'occupational-therapy': 'occupational-therapy-icon.svg',
  'sensory-gym': 'sensory-gym-icon.svg',
  'functional-nutrition': 'functional-nutrition-icon.svg',
  'more than one': 'more-than-one.svg',
  'not-sure-yet': 'not-sure.svg',
  'not sure yet': 'not-sure.svg',
}

const ageImages: Record<string, string> = {
  'under 3': 'age-under-3.svg',
  '3 to 5': 'age-3-5.svg',
  '6 to 8': 'age-6-8.svg',
  '9 to 12': 'age-9-12.svg',
  '13 or over': 'age-13-or-over.svg',
}

const fundingImages: Record<string, string> = {
  'self-managed ndis': 'fund-self.svg',
  'plan-managed ndis': 'fund-plan.svg',
  'applying for the ndis': 'fund-applying.svg',
  'private, or not sure': 'fund-private.svg',
}

const callTimeImages: Record<string, string> = {
  morning: 'call-morning.svg',
  afternoon: 'call-afternoon.svg',
  anytime: 'call-anytime.svg',
}

function normalizeAnswer(value: string) {
  const normalized = value.trim().toLowerCase().replace(/[–—]/g, '-').replace(/\s+/g, ' ').replace(/\s*-\s*/g, '-')
  return normalized === '3-5' ? '3 to 5' : normalized
}

function imageForAnswer(images: Record<string, string>, answer: string) {
  return `/images/${images[normalizeAnswer(answer)] ?? 'not-sure.svg'}`
}

function parseConcern(concern: string | null): CallbackAnswers {
  const answers: CallbackAnswers = {}
  for (const line of (concern ?? '').split(/\r?\n/)) {
    const colon = line.indexOf(':')
    if (colon < 0) continue
    const key = line.slice(0, colon).trim().toLowerCase().replace(/[^a-z]/g, '')
    if (key) answers[key] = line.slice(colon + 1).trim()
  }
  return answers
}

function ago(iso: string) {
  const seconds = (Date.now() - new Date(iso).getTime()) / 1000
  if (seconds < 60) return 'just now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} h ago`
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} d ago`
  return new Date(iso).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' })
}

function waNumber(phone: string) {
  const digits = phone.replace(/[^\d+]/g, '')
  if (digits.startsWith('+')) return digits.slice(1)
  if (digits.startsWith('00')) return digits.slice(2)
  if (digits.startsWith('0')) return `61${digits.slice(1)}`
  return digits
}

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0].toUpperCase()).join('') || '?'
}

function exportCsv(rows: Enquiry[]) {
  const quote = (value: string | null) => `"${(value ?? '').replace(/"/g, '""')}"`
  const head = 'Received,Name,Email,Phone,Child age,Service,Concern'
  const lines = rows.map((row) =>
    [
      quote(new Date(row.created_at).toLocaleString('en-AU')),
      quote(row.parent_name),
      quote(row.email),
      quote(row.phone),
      quote(row.child_age),
      quote(sourceName(row.source)),
      quote(row.concern),
    ].join(','),
  )
  const blob = new Blob([[head, ...lines].join('\n')], { type: 'text/csv;charset=utf-8' })
  const anchor = document.createElement('a')
  anchor.href = URL.createObjectURL(blob)
  anchor.download = `enquiries-${new Date().toISOString().slice(0, 10)}.csv`
  anchor.click()
  URL.revokeObjectURL(anchor.href)
}

function Stat({ icon, label, value, highlight = false }: {
  icon: ReactNode
  label: string
  value: ReactNode
  highlight?: boolean
}) {
  return (
    <div className={`admin-stat${highlight ? ' is-highlight' : ''}`}>
      <div className="admin-stat-label"><span aria-hidden="true">{icon}</span>{label}</div>
      <div className="admin-stat-value">{value}</div>
    </div>
  )
}

function CallbackTiles({ enquiry, answers }: { enquiry: Enquiry; answers: CallbackAnswers }) {
  const needs = answers.lookingfor || 'Not recorded'
  const age = enquiry.child_age || 'Not recorded'
  const funding = answers.funding || 'Not recorded'
  const callTime = answers.besttimetocall || 'Not recorded'
  const tiles = [
    { label: 'Needs', value: needs, image: imageForAnswer(serviceImages, needs) },
    { label: "Child's age", value: age, image: imageForAnswer(ageImages, age) },
    { label: 'Funding', value: funding, image: imageForAnswer(fundingImages, funding) },
    { label: 'Best time', value: callTime, image: imageForAnswer(callTimeImages, callTime) },
  ]

  return (
    <>
      <div className="admin-answer-grid">
        {tiles.map((tile) => (
          <div className="admin-answer-tile" key={tile.label}>
            <img src={tile.image} alt="" />
            <span className="admin-answer-label">{tile.label}</span>
            <span className="admin-answer-value">{tile.value}</span>
          </div>
        ))}
      </div>
      {enquiry.concern && (
        <div className="admin-message-box">
          <h3>Original message</h3>
          <p>{enquiry.concern}</p>
        </div>
      )}
    </>
  )
}

export default function AdminHome() {
  useIdleSignOut(30)
  const queryClient = useQueryClient()
  const { allServices } = useContent()
  svcList = allServices
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState<EnquiryTab>('to-call')
  const [filter, setFilter] = useState('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [actionMessage, setActionMessage] = useState('')
  const [copyMessage, setCopyMessage] = useState('')

  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex'
    document.head.appendChild(meta)
    return () => { meta.remove() }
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
  const toCall = useMemo(() => all.filter((row) => !row.called_at), [all])
  const called = useMemo(() => all.filter((row) => Boolean(row.called_at)), [all])
  const stats = useMemo(() => {
    const midnight = new Date()
    midnight.setHours(0, 0, 0, 0)
    const weekStart = Date.now() - 7 * 86400000
    const requested: Record<string, number> = {}
    all.forEach((row) => {
      const callbackNeeds = row.source === 'callback' ? parseConcern(row.concern).lookingfor : ''
      const label = callbackNeeds || sourceName(row.source)
      if (label) requested[label] = (requested[label] ?? 0) + 1
    })
    const mostAsked = Object.entries(requested).sort((a, b) => b[1] - a[1])[0]
    return {
      today: all.filter((row) => new Date(row.created_at) >= midnight).length,
      week: all.filter((row) => new Date(row.created_at).getTime() >= weekStart).length,
      mostAsked: mostAsked ? `${mostAsked[0]} (${mostAsked[1]})` : '–',
      sourceCounts: all.reduce<Record<string, number>>((counts, row) => {
        if (row.source) counts[row.source] = (counts[row.source] ?? 0) + 1
        return counts
      }, {}),
    }
  }, [all])

  const shown = useMemo(() => {
    const query = search.trim().toLowerCase()
    return all.filter((row) => {
      if (tab === 'to-call' && row.called_at) return false
      if (tab === 'called' && !row.called_at) return false
      if (tab === 'all' && filter !== 'all' && row.source !== filter) return false
      const answer = parseConcern(row.concern)
      return !query || [
        row.parent_name,
        row.email,
        row.phone,
        row.concern,
        row.child_age,
        answer.suburb,
        answer.besttimetocall,
      ].some((value) => (value ?? '').toLowerCase().includes(query))
    })
  }, [all, filter, search, tab])

  useEffect(() => {
    if (selectedId && !shown.some((row) => row.id === selectedId)) setSelectedId(null)
  }, [selectedId, shown])

  if (session.isLoading) return <p className="p-6">Loading…</p>
  if (!session.data) return <Navigate to="/admin/login" replace />

  const selected = shown.find((row) => row.id === selectedId) ?? null
  const callbackAnswers = selected?.source === 'callback' ? parseConcern(selected.concern) : null
  const selectedSuburb = callbackAnswers?.suburb || 'Not provided'
  const selectedSource = selected ? sourceName(selected.source) || 'Not recorded' : ''

  async function setCalled(row: Enquiry, isCalled: boolean) {
    setUpdatingId(row.id)
    setActionMessage('')
    try {
      if (!supabase) throw new Error('Supabase is not configured.')
      const calledAt = isCalled ? new Date().toISOString() : null
      const { data, error } = await supabase
        .from('enquiries')
        .update({ called_at: calledAt })
        .eq('id', row.id)
        .select('id')
      if (error) throw error
      if (!data?.length) throw new Error('No enquiry was updated. Check your admin access and try again.')
      queryClient.setQueryData<Enquiry[]>(['enquiries'], (current) =>
        current?.map((item) => item.id === row.id ? { ...item, called_at: calledAt } : item),
      )
      await queryClient.invalidateQueries({ queryKey: ['admin-enquiry-count'] })
      setActionMessage(isCalled ? 'Marked as called.' : 'Moved back to To call.')
      if (isCalled && tab === 'to-call') setSelectedId(null)
    } catch (error) {
      setActionMessage(error instanceof Error ? error.message : 'Could not update the call status.')
    } finally {
      setUpdatingId(null)
    }
  }

  async function copyNumber(phone: string) {
    setCopyMessage('')
    try {
      if (!navigator.clipboard) throw new Error('Copying is not available in this browser.')
      await navigator.clipboard.writeText(phone)
      setCopyMessage('Number copied.')
    } catch (error) {
      setCopyMessage(error instanceof Error ? error.message : 'Could not copy the number.')
    }
  }

  const familyCountLabel = rows.isLoading
    ? 'Loading enquiries…'
    : rows.isError
      ? 'Enquiries unavailable'
      : toCall.length === 0
        ? 'All caught up'
        : `${toCall.length} ${toCall.length === 1 ? 'family' : 'families'} to call`
  const tabCounts: Record<EnquiryTab, number> = { 'to-call': toCall.length, called: called.length, all: all.length }

  return (
    <AdminShell active="enquiries">
      <Seo title={`Enquiries | ${SITE.name}`} description={`Private staff enquiries dashboard for ${SITE.name}.`} path="/admin" />
      <main id="main" className="mx-auto max-w-6xl px-4 py-8">
        <div className="admin-dashboard-heading">
          <div>
            <h1>{familyCountLabel}</h1>
            <p>Newest first. Tap a name to see what they need.</p>
          </div>
          <div className="admin-dashboard-actions">
            <button type="button" onClick={() => rows.refetch()} className="admin-button admin-button-outline">
              <RefreshCw size={16} className={rows.isFetching ? 'animate-spin' : ''} aria-hidden="true" /> Refresh
            </button>
            <button type="button" onClick={() => exportCsv(shown)} disabled={!shown.length} className="admin-button admin-button-primary">
              <Download size={16} aria-hidden="true" /> Download list
            </button>
          </div>
        </div>

        <section className="admin-stat-grid" aria-label="Enquiry summary">
          <Stat icon={<Inbox size={16} />} label="To call" value={toCall.length} highlight />
          <Stat icon={<Sparkles size={16} />} label="New today" value={stats.today} />
          <Stat icon={<CalendarDays size={16} />} label="Last 7 days" value={stats.week} />
          <Stat icon={<Clock size={16} />} label="Most asked for" value={stats.mostAsked} />
        </section>

        <div className="admin-enquiry-toolbar">
          <div className="admin-tabs" role="group" aria-label="Enquiry status">
            {([
              ['to-call', 'To call'],
              ['called', 'Called'],
              ['all', 'All'],
            ] as [EnquiryTab, string][]).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={tab === id}
                className={`admin-tab${tab === id ? ' is-active' : ''}`}
                onClick={() => { setTab(id); setSelectedId(null); setFilter('all') }}
              >
                {label}<span>{tabCounts[id]}</span>
              </button>
            ))}
          </div>
          {tab === 'all' && (
            <label className="admin-service-filter">
              <span className="sr-only">Filter by service</span>
              <select value={filter} onChange={(event) => { setFilter(event.target.value); setSelectedId(null) }}>
                <option value="all">All services and callback</option>
                <option value="callback">Callback requests</option>
                {allServices.map((service) => <option key={service.slug} value={service.slug}>{service.nav}</option>)}
              </select>
            </label>
          )}
          <label className="admin-search">
            <Search size={17} aria-hidden="true" />
            <span className="sr-only">Search enquiries</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, phone, email…" />
          </label>
        </div>

        {rows.isError && (
          <p className="admin-feedback" role="alert">Could not load enquiries. Check your admin access and Supabase connection.</p>
        )}

        <div className="admin-record-layout">
          <section className={`admin-record-list${selected ? ' is-hidden-mobile' : ''}`} aria-label="Enquiry list">
            {rows.isLoading && <p className="admin-panel-message">Loading enquiries…</p>}
            {rows.isSuccess && shown.length === 0 && (
              <p className="admin-panel-message">{all.length ? 'No enquiries match your search or filters.' : 'No enquiries yet.'}</p>
            )}
            <ul>
              {shown.map((row) => {
                const answers = parseConcern(row.concern)
                const needs = answers.lookingfor
                const image = row.source === 'callback'
                  ? imageForAnswer(serviceImages, needs || 'Not recorded')
                  : `/images/${serviceImages[row.source ?? ''] ?? 'not-sure.svg'}`
                return (
                  <li key={row.id}>
                    <button
                      type="button"
                      className={`admin-record-row${selectedId === row.id ? ' is-selected' : ''}`}
                      aria-pressed={selectedId === row.id}
                      onClick={() => { setSelectedId(row.id); setActionMessage(''); setCopyMessage('') }}
                    >
                      <img src={image} alt="" />
                      <span className="admin-record-row-copy">
                        <span className="admin-record-name">{row.parent_name}</span>
                        <span>{answers.besttimetocall ? `Best time: ${answers.besttimetocall}` : 'Best time not specified'}</span>
                        <span>{ago(row.created_at)}</span>
                      </span>
                      {row.called_at && <Check className="admin-record-called-icon" size={18} aria-label="Called" />}
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>

          <section className={`admin-record-detail${selected ? ' is-visible-mobile' : ''}`} aria-label="Enquiry details">
            {!selected ? (
              <p className="admin-panel-message">Choose a family to see their details.</p>
            ) : (
              <>
                <button type="button" className="admin-back-list" onClick={() => setSelectedId(null)}>
                  <ArrowLeft size={17} aria-hidden="true" /> Back to the list
                </button>
                <div className="admin-detail-heading">
                  <div>
                    <h2>{selected.parent_name}</h2>
                    <p>{selectedSuburb} · {selectedSource}</p>
                  </div>
                  <time dateTime={selected.created_at}>{ago(selected.created_at)}</time>
                </div>
                <div className="admin-contact-actions">
                  <a className="admin-button admin-button-primary admin-call-button" href={`tel:${selected.phone.replace(/[^\d+]/g, '')}`}>
                    <Phone size={18} aria-hidden="true" /> Call
                  </a>
                  <a
                    className="admin-button admin-button-outline"
                    href={`https://wa.me/${waNumber(selected.phone)}?text=${encodeURIComponent(`Hi ${selected.parent_name.split(' ')[0]}, thanks for contacting ${SITE.name}.`)}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <MessageCircle size={17} aria-hidden="true" /> WhatsApp
                  </a>
                  {selected.email && (
                    <a className="admin-button admin-button-outline" href={`mailto:${selected.email}`}>
                      <Mail size={17} aria-hidden="true" /> Email
                    </a>
                  )}
                  <button type="button" className="admin-button admin-button-outline" onClick={() => copyNumber(selected.phone)}>
                    {copyMessage === 'Number copied.' ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
                    {copyMessage === 'Number copied.' ? 'Copied' : 'Copy number'}
                  </button>
                </div>
                {copyMessage && <p className="admin-status-message" role="status">{copyMessage}</p>}
                <dl className="admin-contact-facts">
                  <div><dt>Mobile</dt><dd>{selected.phone}</dd></div>
                  {selected.email && <div><dt>Email</dt><dd>{selected.email}</dd></div>}
                  <div><dt>Suburb</dt><dd>{selectedSuburb}</dd></div>
                  <div><dt>Where it came from</dt><dd>{selectedSource}</dd></div>
                </dl>

                {callbackAnswers ? (
                  <CallbackTiles enquiry={selected} answers={callbackAnswers} />
                ) : selected.concern ? (
                  <div className="admin-message-box">
                    <h3>Message</h3>
                    <p>{selected.concern}</p>
                  </div>
                ) : null}

                {selected.called_at && (
                  <p className="admin-called-note">Called {new Date(selected.called_at).toLocaleString('en-AU', { dateStyle: 'medium', timeStyle: 'short' })}</p>
                )}
                {actionMessage && <p className="admin-status-message" role="status">{actionMessage}</p>}
                <button
                  type="button"
                  className={`admin-button ${selected.called_at ? 'admin-button-outline' : 'admin-button-orange'}`}
                  disabled={updatingId === selected.id}
                  onClick={() => setCalled(selected, !selected.called_at)}
                >
                  {updatingId === selected.id ? 'Saving…' : selected.called_at ? 'Move back to To call' : 'Mark as called'}
                </button>
              </>
            )}
          </section>
        </div>
      </main>
    </AdminShell>
  )
}
