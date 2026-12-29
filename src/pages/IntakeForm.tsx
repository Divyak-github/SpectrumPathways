import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { CheckCircle2 } from 'lucide-react'
import Seo from '../components/Seo'
import { supabase } from '../lib/supabase'
import { SITE } from '../config'
import { useContent } from '../lib/content'

const STATES = ['ACT', 'NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA']
const REFERRERS = ['Self / parent / guardian', 'GP', 'Paediatrician', 'School or childcare', 'Other health professional', 'Other']
const FUNDING = ['NDIS (self-managed)', 'NDIS (plan-managed)', 'NDIS (NDIA-managed)', 'Private (self-funded)', 'Medicare / Chronic Disease Management plan', 'Not sure yet']

const initial = {
  child_first_name: '', child_last_name: '', child_preferred_name: '', child_dob: '', child_gender: '', child_school: '',
  guardian_name: '', guardian_relationship: '', guardian_phone: '', guardian_email: '',
  address: '', suburb: '', state: '', postcode: '',
  referral_source: '', referrer_name: '', referrer_contact: '',
  services: [] as string[], concerns: '', goals: '', diagnosis: '', other_providers: '', medical_notes: '',
  funding: '', ndis_number: '',
  consent_collect: false, consent_contact: false,
  website: '', // honeypot: real people never see or fill this
}
type Form = typeof initial

const input = 'w-full rounded-lg border border-ink/20 bg-cream px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand'

function Section({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-sage bg-cream p-5 shadow-sm md:p-6">
      <h2 className="flex items-center gap-3 font-display text-xl font-bold">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-sm text-cream">{n}</span>
        {title}
      </h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  )
}

function Field({ label, required, error, wide, children }: { label: string; required?: boolean; error?: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <label className={`block text-sm font-semibold ${wide ? 'sm:col-span-2' : ''}`}>
      {label}{required && <span className="text-green"> *</span>}
      <div className="mt-1 font-normal">{children}</div>
      {error && <span className="mt-1 block border-l-2 border-orange pl-2 text-xs font-semibold text-green">{error}</span>}
    </label>
  )
}

export default function IntakeForm() {
  const { services } = useContent()
  const [f, setF] = useState<Form>(initial)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [done, setDone] = useState(false)
  const [loadedAt] = useState(() => Date.now())
  const today = new Date().toISOString().slice(0, 10)

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF((p) => ({ ...p, [k]: e.target.value }))
  const toggleService = (slug: string) =>
    setF((p) => ({ ...p, services: p.services.includes(slug) ? p.services.filter((s) => s !== slug) : [...p.services, slug] }))

  const save = useMutation({
    mutationFn: async () => {
      if (!supabase) throw new Error('Supabase is not configured')
      const { website: _hp, ...rest } = f
      const { error } = await supabase.from('intake_forms').insert({
        child_first_name: f.child_first_name.trim(),
        child_last_name: f.child_last_name.trim(),
        child_dob: f.child_dob,
        guardian_name: f.guardian_name.trim(),
        guardian_phone: f.guardian_phone.trim(),
        guardian_email: f.guardian_email.trim(),
        services: f.services,
        referral_source: f.referral_source || null,
        funding: f.funding || null,
        consented: f.consent_collect,
        data: rest,
      })
      if (error) throw error
    },
    onSuccess: () => { setDone(true); window.scrollTo({ top: 0, behavior: 'smooth' }) },
  })

  function submit() {
    if (f.website || Date.now() - loadedAt < 4000) { setDone(true); return } // bot: pretend success
    const e: Record<string, string> = {}
    const need = (k: keyof Form, msg = 'Required') => { if (!String(f[k]).trim()) e[k] = msg }
    need('child_first_name'); need('child_last_name'); need('child_dob')
    need('guardian_name'); need('guardian_relationship'); need('guardian_phone'); need('guardian_email')
    need('concerns', 'Please tell us a little about your concerns'); need('funding', 'Please choose one')
    if (f.child_dob && f.child_dob > today) e.child_dob = 'Date of birth must be in the past'
    if (f.guardian_email && !/^\S+@\S+\.\S+$/.test(f.guardian_email)) e.guardian_email = 'Enter a valid email'
    if (f.guardian_phone && f.guardian_phone.replace(/\D/g, '').length < 8) e.guardian_phone = 'Enter a valid phone number'
    if (!f.services.length) e.services = 'Choose at least one service'
    if (!f.consent_collect) e.consent_collect = 'We need your consent to proceed'
    setErrors(e)
    if (Object.keys(e).length) {
      document.getElementById('form-errors')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    save.mutate()
  }

  if (done) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-sage bg-cream p-8 text-center shadow-sm">
        <Seo title={`Intake form | ${SITE.name}`} description="Submit an intake form." path="/intake-form" />
        <CheckCircle2 className="mx-auto text-teal" size={48} />
        <h1 className="mt-4 font-display text-2xl font-bold">Thank you, we have your form.</h1>
        <p className="mt-2">We will review it and contact you on the phone number or email you gave us.</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Seo
        title={`Intake Form | ${SITE.name}`}
        description={`Start with ${SITE.name}: complete our online intake and referral form for your child.`}
        path="/intake-form"
      />
      <h1 className="font-display text-3xl font-bold md:text-4xl">Intake form</h1>
      <p className="mt-2 max-w-xl text-lg">
        Tell us about your child and what you are hoping for. It takes about five minutes. Parents, carers and referrers can all use this form.
      </p>

      {Object.keys(errors).length > 0 && (
        <p id="form-errors" role="alert" className="mt-6 rounded-xl border border-sage bg-cream p-4 text-sm font-semibold text-green">
          Please check the highlighted fields below.
        </p>
      )}

      <div className="mt-8 space-y-6">
        <Section n={1} title="About the child">
          <Field label="First name" required error={errors.child_first_name}><input maxLength={200} className={input} value={f.child_first_name} onChange={set('child_first_name')} autoComplete="off" /></Field>
          <Field label="Last name" required error={errors.child_last_name}><input maxLength={200} className={input} value={f.child_last_name} onChange={set('child_last_name')} autoComplete="off" /></Field>
          <Field label="Preferred name"><input maxLength={200} className={input} value={f.child_preferred_name} onChange={set('child_preferred_name')} /></Field>
          <Field label="Date of birth" required error={errors.child_dob}><input maxLength={200} type="date" max={today} className={input} value={f.child_dob} onChange={set('child_dob')} /></Field>
          <Field label="Gender">
            <select className={input} value={f.child_gender} onChange={set('child_gender')}>
              <option value="">Prefer not to say</option><option>Female</option><option>Male</option><option>Non-binary</option><option>Other</option>
            </select>
          </Field>
          <Field label="School or childcare"><input maxLength={200} className={input} value={f.child_school} onChange={set('child_school')} /></Field>
        </Section>

        <Section n={2} title="Parent or guardian">
          <Field label="Full name" required error={errors.guardian_name}><input maxLength={200} className={input} value={f.guardian_name} onChange={set('guardian_name')} autoComplete="name" /></Field>
          <Field label="Relationship to child" required error={errors.guardian_relationship}><input maxLength={200} className={input} placeholder="e.g. Mother" value={f.guardian_relationship} onChange={set('guardian_relationship')} /></Field>
          <Field label="Mobile or phone" required error={errors.guardian_phone}><input maxLength={200} type="tel" className={input} value={f.guardian_phone} onChange={set('guardian_phone')} autoComplete="tel" /></Field>
          <Field label="Email" required error={errors.guardian_email}><input maxLength={200} type="email" className={input} value={f.guardian_email} onChange={set('guardian_email')} autoComplete="email" /></Field>
          <Field label="Street address" wide><input maxLength={200} className={input} value={f.address} onChange={set('address')} autoComplete="street-address" /></Field>
          <Field label="Suburb"><input maxLength={200} className={input} value={f.suburb} onChange={set('suburb')} /></Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="State">
              <select className={input} value={f.state} onChange={set('state')}><option value="">Select</option>{STATES.map((s) => <option key={s}>{s}</option>)}</select>
            </Field>
            <Field label="Postcode"><input inputMode="numeric" maxLength={4} className={input} value={f.postcode} onChange={set('postcode')} /></Field>
          </div>
        </Section>

        <Section n={3} title="Referral and services">
          <Field label="Who is referring?">
            <select className={input} value={f.referral_source} onChange={set('referral_source')}><option value="">Select</option>{REFERRERS.map((r) => <option key={r}>{r}</option>)}</select>
          </Field>
          <Field label="Referrer's name"><input maxLength={200} className={input} value={f.referrer_name} onChange={set('referrer_name')} /></Field>
          <Field label="Referrer's phone or email" wide><input maxLength={200} className={input} value={f.referrer_contact} onChange={set('referrer_contact')} /></Field>
          <fieldset className="sm:col-span-2">
            <legend className="text-sm font-semibold">Services you are interested in <span className="text-green">*</span></legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {services.map((s) => {
                const on = f.services.includes(s.slug)
                return (
                  <button
                    type="button" key={s.slug} onClick={() => toggleService(s.slug)} aria-pressed={on}
                    className="rounded-full border px-4 py-2 text-sm font-semibold transition"
                    style={{ borderColor: s.accent, background: on ? '#006553' : 'transparent', color: on ? '#FAF8F2' : undefined }}
                  >{s.nav}</button>
                )
              })}
            </div>
            {errors.services && <span className="mt-1 block border-l-2 border-orange pl-2 text-xs font-semibold text-green">{errors.services}</span>}
          </fieldset>
          <Field label="What are your main concerns?" required wide error={errors.concerns}>
            <textarea maxLength={2000} rows={4} className={input} value={f.concerns} onChange={set('concerns')} />
          </Field>
          <Field label="What would you like to work towards?" wide><textarea maxLength={2000} rows={3} className={input} value={f.goals} onChange={set('goals')} /></Field>
        </Section>

        <Section n={4} title="Health background">
          <Field label="Diagnoses, if any" wide><textarea maxLength={2000} rows={2} className={input} value={f.diagnosis} onChange={set('diagnosis')} /></Field>
          <Field label="Other therapists or providers involved" wide><textarea maxLength={2000} rows={2} className={input} value={f.other_providers} onChange={set('other_providers')} /></Field>
          <Field label="Medical notes, allergies or anything we should know" wide><textarea maxLength={2000} rows={3} className={input} value={f.medical_notes} onChange={set('medical_notes')} /></Field>
        </Section>

        <Section n={5} title="Funding">
          <Field label="How will sessions be funded?" required error={errors.funding}>
            <select className={input} value={f.funding} onChange={set('funding')}><option value="">Select</option>{FUNDING.map((x) => <option key={x}>{x}</option>)}</select>
          </Field>
          {f.funding.startsWith('NDIS') && (
            <Field label="NDIS participant number"><input maxLength={200} inputMode="numeric" className={input} value={f.ndis_number} onChange={set('ndis_number')} /></Field>
          )}
        </Section>

        <section className="space-y-3 rounded-2xl border border-sage bg-cream p-5 shadow-sm md:p-6">
          <h2 className="font-display text-xl font-bold">Consent</h2>
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" className="mt-1 h-4 w-4" checked={f.consent_collect} onChange={(e) => setF({ ...f, consent_collect: e.target.checked })} />
            <span>
              I consent to {SITE.name} collecting and storing this information, including health information about my child, to assess and provide services.
              I am the parent or guardian, or I have their authority to submit this form. See our{' '}
              <Link to="/privacy" className="font-semibold underline">Privacy Policy</Link>. <span className="text-green">*</span>
            </span>
          </label>
          {errors.consent_collect && <span className="block border-l-2 border-orange pl-2 text-xs font-semibold text-green">{errors.consent_collect}</span>}
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" className="mt-1 h-4 w-4" checked={f.consent_contact} onChange={(e) => setF({ ...f, consent_contact: e.target.checked })} />
            <span>It is okay to contact the referrer or other providers named above about my child.</span>
          </label>
        </section>

        {/* honeypot */}
        <div aria-hidden className="absolute -left-[9999px]">
          <label>Website<input tabIndex={-1} autoComplete="off" value={f.website} onChange={set('website')} /></label>
        </div>

        <div>
          <button
            onClick={submit} disabled={save.isPending}
            className="rounded-full bg-brand px-8 py-3 font-semibold text-cream disabled:opacity-50"
          >{save.isPending ? 'Sending…' : 'Submit intake form'}</button>
          {save.isError && <p className="mt-3 border-l-2 border-orange pl-2 text-sm font-semibold text-green">We could not send your form. Please try again, or contact us on WhatsApp.</p>}
        </div>
      </div>
    </div>
  )
}
