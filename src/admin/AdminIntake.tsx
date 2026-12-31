import { useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Navigate } from 'react-router-dom'
import { ArrowLeft, Mail, Phone, RefreshCw, Search } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useIdleSignOut } from './useIdleSignOut'
import AdminShell from './AdminShell'
import { SITE } from '../config'
import { useContent } from '../lib/content'
import Seo from '../components/Seo'

type Intake = {
  id: string
  created_at: string
  child_first_name: string
  child_last_name: string
  child_dob: string
  guardian_name: string
  guardian_phone: string
  guardian_email: string
  services: string[]
  referral_source: string | null
  funding: string | null
  data: Record<string, unknown>
}

const LABELS: Record<string, string> = {
  child_preferred_name: 'Preferred name',
  child_gender: 'Gender',
  child_school: 'School or childcare',
  guardian_relationship: 'Relationship to child',
  address: 'Address',
  suburb: 'Suburb',
  state: 'State',
  postcode: 'Postcode',
  referrer_name: "Referrer's name",
  referrer_contact: "Referrer's contact",
  concerns: 'Main concerns',
  goals: 'Goals',
  diagnosis: 'Diagnoses',
  other_providers: 'Other providers',
  medical_notes: 'Medical notes',
  ndis_number: 'NDIS number',
  consent_contact: 'OK to contact referrer/providers',
}

const CHILD_FIELDS = ['child_preferred_name', 'child_gender', 'child_school']
const PARENT_FIELDS = ['guardian_relationship', 'address', 'suburb', 'state', 'postcode']
const NEED_FIELDS = ['concerns', 'goals']
const REFERRAL_FIELDS = ['referrer_name', 'referrer_contact', 'consent_contact']
const HEALTH_FIELDS = ['diagnosis', 'medical_notes', 'ndis_number', 'other_providers']

function age(dob: string) {
  if (!dob) return 'Age not provided'
  const date = new Date(dob)
  if (Number.isNaN(date.getTime())) return 'Age not provided'
  const now = new Date()
  const months = (now.getFullYear() - date.getFullYear()) * 12 + now.getMonth() - date.getMonth() - (now.getDate() < date.getDate() ? 1 : 0)
  return months < 36 ? `${months} months` : `${Math.floor(months / 12)} years`
}

function ago(iso: string) {
  const seconds = (Date.now() - new Date(iso).getTime()) / 1000
  if (seconds < 60) return 'just now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} h ago`
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} d ago`
  return new Date(iso).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' })
}

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join('') || '?'
}

function formatValue(value: unknown): string | null {
  if (value === undefined || value === null || value === '' || value === false) return null
  if (value === true) return 'Yes'
  if (Array.isArray(value)) return value.map(String).join(', ')
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

function FieldList({ data, fields }: { data: Record<string, unknown>; fields: string[] }) {
  const items = fields.flatMap((key) => {
    const value = formatValue(data[key])
    return value ? [{ key, label: LABELS[key] ?? key, value }] : []
  })
  if (!items.length) return <p className="admin-empty-field">Not provided</p>
  return (
    <dl className="admin-intake-facts">
      {items.map(({ key, label, value }) => (
        <div key={key}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

function IntakeGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="admin-intake-group">
      <h3>{title}</h3>
      {children}
    </section>
  )
}

export default function AdminIntake() {
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [showHealthDetails, setShowHealthDetails] = useState(false)
  useIdleSignOut(30)
  const { allServices } = useContent()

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
    queryKey: ['intake'],
    enabled: !!session.data,
    queryFn: async () => {
      const { data, error } = await supabase!.rpc('list_intake_forms')
      if (error) throw error
      return data as Intake[]
    },
  })
  const shown = useMemo(() => {
    const query = search.trim().toLowerCase()
    return (rows.data ?? []).filter((row) => !query || [
      row.child_first_name,
      row.child_last_name,
      row.guardian_name,
      row.guardian_phone,
      row.guardian_email,
      row.services.join(' '),
      row.referral_source,
    ].some((value) => (value ?? '').toLowerCase().includes(query)))
  }, [rows.data, search])

  useEffect(() => {
    if (selectedId && !shown.some((row) => row.id === selectedId)) {
      setSelectedId(null)
      setShowHealthDetails(false)
    }
  }, [selectedId, shown])

  if (session.isLoading) return <p className="p-6">Loading…</p>
  if (!session.data) return <Navigate to="/admin/login" replace />

  const selected = shown.find((row) => row.id === selectedId) ?? null
  const openForm = (id: string) => {
    setSelectedId(id)
    setShowHealthDetails(false)
  }

  return (
    <AdminShell active="intake">
      <Seo title={`Intake forms | ${SITE.name}`} description={`Private intake forms dashboard for ${SITE.name}.`} path="/admin/intake" />
      <main id="main" className="mx-auto max-w-6xl px-4 py-8">
        <div className="admin-dashboard-heading">
          <div>
            <h1>Intake forms</h1>
            <p>{rows.isLoading ? 'Loading forms…' : rows.isError ? 'Intake forms unavailable.' : `${rows.data?.length ?? 0} submitted. Tap a name to see the form.`}</p>
          </div>
          <button type="button" onClick={() => rows.refetch()} className="admin-button admin-button-outline">
            <RefreshCw size={16} className={rows.isFetching ? 'animate-spin' : ''} aria-hidden="true" /> Refresh
          </button>
        </div>

        <label className="admin-search admin-intake-search">
          <Search size={17} aria-hidden="true" />
          <span className="sr-only">Search intake forms</span>
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search child, parent, phone or email…" />
        </label>

        {rows.isError && (
          <p className="admin-feedback" role="alert">Could not load intake forms. Check you are listed in the admins table and that intake.sql has been run.</p>
        )}

        <div className="admin-record-layout admin-intake-layout">
          <section className={`admin-record-list${selected ? ' is-hidden-mobile' : ''}`} aria-label="Intake form list">
            {rows.isLoading && <p className="admin-panel-message">Loading intake forms…</p>}
            {rows.isSuccess && shown.length === 0 && (
              <p className="admin-panel-message">{rows.data?.length ? 'No forms match your search.' : 'No intake forms yet.'}</p>
            )}
            <ul>
              {shown.map((row) => {
                const childName = `${row.child_first_name} ${row.child_last_name}`.trim()
                return (
                  <li key={row.id}>
                    <button
                      type="button"
                      className={`admin-record-row${selectedId === row.id ? ' is-selected' : ''}`}
                      aria-pressed={selectedId === row.id}
                      onClick={() => openForm(row.id)}
                    >
                      <span className="admin-initial-avatar" aria-hidden="true">{initials(childName)}</span>
                      <span className="admin-record-row-copy">
                        <span className="admin-record-name">{childName}</span>
                        <span>{row.guardian_name} · {age(row.child_dob)}</span>
                        <span>{ago(row.created_at)}</span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>

          <section className={`admin-record-detail admin-intake-detail${selected ? ' is-visible-mobile' : ''}`} aria-label="Intake form details">
            {!selected ? (
              <p className="admin-panel-message">Choose a child to see their intake form.</p>
            ) : (
              <>
                <button type="button" className="admin-back-list" onClick={() => { setSelectedId(null); setShowHealthDetails(false) }}>
                  <ArrowLeft size={17} aria-hidden="true" /> Back to the list
                </button>
                <div className="admin-detail-heading">
                  <div>
                    <h2>{selected.child_first_name} {selected.child_last_name}</h2>
                    <p>{age(selected.child_dob)} · Submitted {ago(selected.created_at)}</p>
                  </div>
                </div>
                <div className="admin-contact-actions">
                  <a className="admin-button admin-button-primary" href={`tel:${selected.guardian_phone.replace(/[^\d+]/g, '')}`}>
                    <Phone size={18} aria-hidden="true" /> Call parent or carer
                  </a>
                  <a className="admin-button admin-button-outline" href={`mailto:${selected.guardian_email}`}>
                    <Mail size={17} aria-hidden="true" /> Email
                  </a>
                </div>

                <IntakeGroup title="Child">
                  <dl className="admin-intake-facts">
                    <div>
                      <dt>Date of birth</dt>
                      <dd>{selected.child_dob ? new Date(selected.child_dob).toLocaleDateString('en-AU', { dateStyle: 'long' }) : 'Not provided'}</dd>
                    </div>
                  </dl>
                  <FieldList data={selected.data ?? {}} fields={CHILD_FIELDS} />
                </IntakeGroup>

                <IntakeGroup title="Parent or carer">
                  <dl className="admin-intake-facts">
                    <div><dt>Name</dt><dd>{selected.guardian_name}</dd></div>
                    <div><dt>Mobile</dt><dd>{selected.guardian_phone}</dd></div>
                    <div><dt>Email</dt><dd>{selected.guardian_email}</dd></div>
                  </dl>
                  <FieldList data={selected.data ?? {}} fields={PARENT_FIELDS} />
                </IntakeGroup>

                <IntakeGroup title="What they need">
                  <div className="admin-intake-facts">
                    <div>
                      <dt>Services</dt>
                      <dd className="admin-service-chips">
                        {selected.services.map((slug) => {
                          const service = allServices.find((item) => item.slug === slug)
                          return <span key={slug}>{service?.nav ?? slug}</span>
                        })}
                        {!selected.services.length && 'Not provided'}
                      </dd>
                    </div>
                    {selected.funding && <div><dt>Funding</dt><dd>{selected.funding}</dd></div>}
                  </div>
                  <FieldList data={selected.data ?? {}} fields={NEED_FIELDS} />
                  <button
                    type="button"
                    className="admin-health-toggle"
                    aria-expanded={showHealthDetails}
                    onClick={() => setShowHealthDetails((shownDetails) => !shownDetails)}
                  >
                    {showHealthDetails ? 'Hide health and NDIS details' : 'Show health and NDIS details'}
                  </button>
                  {showHealthDetails && <FieldList data={selected.data ?? {}} fields={HEALTH_FIELDS} />}
                </IntakeGroup>

                <IntakeGroup title="Referral">
                  {selected.referral_source && (
                    <dl className="admin-intake-facts">
                      <div><dt>Referral source</dt><dd>{selected.referral_source}</dd></div>
                    </dl>
                  )}
                  <FieldList data={selected.data ?? {}} fields={REFERRAL_FIELDS} />
                </IntakeGroup>
              </>
            )}
          </section>
        </div>
      </main>
    </AdminShell>
  )
}
