import { useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, Navigate } from 'react-router-dom'
import { ArrowLeft, Mail, Phone, RefreshCw, Search } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useIdleSignOut } from './useIdleSignOut'
import { SITE } from '../config'
import { useContent } from '../lib/content'
import Seo from '../components/Seo'

type Intake = {
  id: string; created_at: string; child_first_name: string; child_last_name: string; child_dob: string
  guardian_name: string; guardian_phone: string; guardian_email: string; services: string[]
  referral_source: string | null; funding: string | null; data: Record<string, unknown>
}

const LABELS: Record<string, string> = {
  child_preferred_name: 'Preferred name', child_gender: 'Gender', child_school: 'School or childcare',
  guardian_relationship: 'Relationship', address: 'Address', suburb: 'Suburb', state: 'State', postcode: 'Postcode',
  referrer_name: 'Referrer', referrer_contact: 'Referrer contact', concerns: 'Main concerns', goals: 'Goals',
  diagnosis: 'Diagnoses', other_providers: 'Other providers', medical_notes: 'Medical notes',
  ndis_number: 'NDIS number', consent_contact: 'OK to contact referrer/providers',
}

function age(dob: string) {
  const d = new Date(dob), n = new Date()
  const months = (n.getFullYear() - d.getFullYear()) * 12 + n.getMonth() - d.getMonth() - (n.getDate() < d.getDate() ? 1 : 0)
  return months < 36 ? `${months} months` : `${Math.floor(months / 12)} years`
}

export default function AdminIntake() {
  const [search, setSearch] = useState('')
  useIdleSignOut(30)
  const { allServices } = useContent()
  useEffect(() => {
    const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'
    document.head.appendChild(m)
    return () => { m.remove() }
  }, [])

  const session = useQuery({ queryKey: ['session'], queryFn: async () => (await supabase?.auth.getSession())?.data.session ?? null })
  const rows = useQuery({
    queryKey: ['intake'], enabled: !!session.data,
    queryFn: async () => {
      const { data, error } = await supabase!.rpc('list_intake_forms')
      if (error) throw error
      return data as Intake[]
    },
  })
  const shown = useMemo(() => {
    const q = search.trim().toLowerCase()
    return (rows.data ?? []).filter((r) => !q || `${r.child_first_name} ${r.child_last_name} ${r.guardian_name} ${r.guardian_phone} ${r.guardian_email}`.toLowerCase().includes(q))
  }, [rows.data, search])

  if (session.isLoading) return <p className="p-6">Loading…</p>
  if (!session.data) return <Navigate to="/admin/login" replace />

  return (
    <div className="min-h-screen bg-mist font-body text-ink">
      <Seo title={`Intake forms | ${SITE.name}`} description={`Private intake forms dashboard for ${SITE.name}.`} path="/admin/intake" />
      <header className="border-b border-sage">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link to="/admin" className="inline-flex items-center gap-1 text-sm font-semibold hover:underline"><ArrowLeft size={16} /> Enquiries</Link>
          <Link to="/admin/content" className="text-sm font-semibold hover:underline">Site content</Link>
          <span className="font-display font-bold">{SITE.name} <span className="rounded-full bg-ink px-2 py-0.5 text-xs text-cream">Admin</span></span>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-5xl px-4 py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><h1 className="font-display text-3xl font-bold">Intake forms</h1><p className="text-green">{rows.data?.length ?? 0} submitted</p></div>
          <button onClick={() => rows.refetch()} className="inline-flex items-center gap-1 rounded-full border border-ink/25 px-3 py-1.5 text-sm font-semibold hover:bg-cream">
            <RefreshCw size={15} className={rows.isFetching ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>
        <div className="relative mt-6">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-teal" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search child, parent, phone or email"
            className="w-full rounded-full border border-ink/20 bg-cream py-2 pl-9 pr-4 focus:outline-none focus:ring-2 focus:ring-brand" />
        </div>

        {rows.isError && <p className="mt-6 rounded-xl border border-sage bg-cream p-4 text-green">No access. Check you are listed in the admins table and that intake.sql has been run.</p>}
        {rows.isSuccess && !shown.length && <p className="mt-10 text-center text-green">No intake forms yet.</p>}

        <ul className="mt-6 space-y-3">
          {shown.map((r) => (
            <li key={r.id} className="rounded-2xl border border-sage bg-cream p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display text-xl font-semibold">{r.child_first_name} {r.child_last_name} <span className="text-base font-normal text-green">· {age(r.child_dob)}</span></p>
                  <p className="text-sm text-green">{r.guardian_name} · {r.guardian_phone} · {r.guardian_email}</p>
                </div>
                <p className="text-sm text-green">{new Date(r.created_at).toLocaleString('en-AU', { dateStyle: 'medium', timeStyle: 'short' })}</p>
              </div>
              <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
                {r.services.map((slug) => {
                  const s = allServices.find((x) => x.slug === slug)
                  return <span key={slug} className="rounded-full border px-2.5 py-1 text-green" style={{ borderColor: s?.accent ?? '#006553' }}>{s?.nav ?? slug}</span>
                })}
                {r.funding && <span className="rounded-full border border-ink/25 px-2.5 py-1">{r.funding}</span>}
                {r.referral_source && <span className="rounded-full border border-ink/25 px-2.5 py-1">Referred by: {r.referral_source}</span>}
              </div>
              <details className="mt-4">
                <summary className="cursor-pointer text-sm font-semibold text-brand">View full form</summary>
                <dl className="mt-3 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                  <div><dt className="font-semibold">Date of birth</dt><dd>{new Date(r.child_dob).toLocaleDateString('en-AU', { dateStyle: 'long' })}</dd></div>
                  {Object.entries(LABELS).map(([k, label]) => {
                    const v = r.data?.[k]
                    if (v === undefined || v === '' || v === false) return null
                    return <div key={k} className={String(v).length > 60 ? 'sm:col-span-2' : ''}><dt className="font-semibold">{label}</dt><dd className="whitespace-pre-wrap">{v === true ? 'Yes' : String(v)}</dd></div>
                  })}
                </dl>
              </details>
              <div className="mt-4 flex flex-wrap gap-2 text-sm font-semibold">
                <a href={`tel:${r.guardian_phone.replace(/[^\d+]/g, '')}`} className="inline-flex items-center gap-1 rounded-full border border-ink/25 px-3 py-1.5 hover:bg-mist"><Phone size={14} /> Call</a>
                <a href={`mailto:${r.guardian_email}`} className="inline-flex items-center gap-1 rounded-full border border-ink/25 px-3 py-1.5 hover:bg-mist"><Mail size={14} /> Email</a>
              </div>
            </li>
          ))}
        </ul>
      </main>
    </div>
  )
}
