import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import Seo from '../components/Seo'
import { SITE } from '../config'
import { supabase } from '../lib/supabase'
import { useContent, useWaLink } from '../lib/content'

const STEP_CAPTIONS = [
  'Step 1 of 5',
  'Step 2 of 5 · Great start',
  'Step 3 of 5 · Halfway there',
  'Step 4 of 5 · Nearly there',
  'Step 5 of 5 · Last one',
]
const STATES = ['ACT', 'NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA']
const REFERRERS = ['GP', 'Paediatrician', 'School or childcare', 'Other health professional', 'Other']
const SERVICE_CHOICES = [
  { value: 'occupational-therapy', label: 'Occupational therapy', image: '/images/occupational-therapy-icon.svg' },
  { value: 'sensory-gym', label: 'Sensory gym', image: '/images/sensory-gym-icon.svg' },
  { value: 'speech-pathology', label: 'Speech pathology', image: '/images/speech-pathology-icon.svg' },
  { value: 'functional-nutrition', label: 'Functional nutrition', image: '/images/functional-nutrition-icon.svg' },
]
const FUNDING_CHOICES = [
  { value: 'NDIS (self-managed)', label: 'Self-managed NDIS', image: '/images/fund-self.svg' },
  { value: 'NDIS (plan-managed)', label: 'Plan-managed NDIS', image: '/images/fund-plan.svg' },
  { value: 'NDIS (NDIA-managed)', label: 'NDIA-managed NDIS', image: '/images/fund-ndia.svg' },
  { value: 'Private (self-funded)', label: 'Private', image: '/images/fund-private.svg' },
  { value: 'Medicare / Chronic Disease Management plan', label: 'Medicare plan', image: '/images/fund-medicare.svg' },
  { value: 'Not sure yet', label: 'Not sure yet', image: '/images/not-sure.svg' },
]

const initial = {
  child_first_name: '', child_last_name: '', child_preferred_name: '', child_dob: '', child_gender: '', child_school: '',
  guardian_name: '', guardian_relationship: '', guardian_phone: '', guardian_email: '',
  address: '', suburb: '', state: '', postcode: '',
  referral_source: 'Self / parent / guardian', referrer_name: '', referrer_contact: '',
  services: [] as string[], concerns: '', goals: '', diagnosis: '', other_providers: '', medical_notes: '',
  funding: '', ndis_number: '',
  consent_collect: false, consent_contact: false,
  website: '',
}
type Form = typeof initial
type TextField = { [Key in keyof Form]: Form[Key] extends string ? Key : never }[keyof Form]

function Field({
  id,
  label,
  required,
  error,
  children,
}: {
  id: string
  label: string
  required?: boolean
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="intake-field">
      <label htmlFor={id} className="intake-label">
        {label}{required && <span aria-hidden="true"> *</span>}
      </label>
      {children}
      {error && <p id={`${id}-error`} className="intake-error">{error}</p>}
    </div>
  )
}

function JourneyBanner({ step, done }: { step: number; done: boolean }) {
  const treePositions = [13, 31, 50, 69, 87]
  const progress = done ? 1 : step / 4
  const title = done ? 'Thank you, we have your form' : "Let's get to know your child"
  const intro = done
    ? "We'll take it from here."
    : step === 0
      ? 'Five short steps, about five minutes. Parents, carers and referrers can all use this form.'
      : 'Five short steps, about five minutes.'

  return (
    <header className="intake-banner" style={{ '--intake-progress': progress } as React.CSSProperties}>
      <img
        src="/images/sun.svg"
        alt=""
        aria-hidden="true"
        className="intake-sun"
        style={{ bottom: `${86 + progress * 28}px` }}
      />
      <div className="intake-banner-copy">
        <h1>{title}</h1>
        <p>{intro}</p>
      </div>
      <div className="intake-hills" aria-hidden="true" />
      <div className="intake-trees" aria-hidden="true">
        {treePositions.slice(0, done ? 5 : step + 1).map((left, index) => (
          <img
            key={index}
            src={index % 2 === 0 ? '/images/tree-orange.svg' : '/images/tree-teal.svg'}
            alt=""
            className="intake-tree"
            style={{ left: `${left}%` }}
          />
        ))}
      </div>
      <div className="intake-road" aria-hidden="true">
        <img
          src="/images/toy-car.svg"
          alt=""
          className="intake-car"
          style={{ left: `${8 + progress * 78}%` }}
        />
      </div>
    </header>
  )
}

export default function IntakeForm() {
  const { site } = useContent()
  const wa = useWaLink()
  const [form, setForm] = useState<Form>(initial)
  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [announcement, setAnnouncement] = useState('')
  const [isReferring, setIsReferring] = useState(false)
  const [addressOpen, setAddressOpen] = useState(false)
  const [done, setDone] = useState(false)
  const [loadedAt] = useState(() => Date.now())
  const questionRef = useRef<HTMLHeadingElement>(null)
  const mounted = useRef(false)
  const today = new Date().toISOString().slice(0, 10)

  const childName = form.child_preferred_name.trim() || form.child_first_name.trim() || 'your child'
  const hasStepFourNotes = Boolean(form.diagnosis.trim() || form.other_providers.trim() || form.medical_notes.trim())
  const questions = [
    'First, who are we meeting?',
    `Who looks after ${childName}?`,
    `What would help ${childName} most?`,
    'Anything we should know?',
    'How will support be funded?',
  ]
  const isPartFilled = isReferring || Object.entries(form).some(([key, value]) => {
    if (key === 'website' || (key === 'referral_source' && value === 'Self / parent / guardian')) return false
    if (Array.isArray(value)) return value.length > 0
    return typeof value === 'boolean' ? value : Boolean(value.trim())
  })

  const save = useMutation({
    mutationFn: async () => {
      if (!supabase) throw new Error('Supabase is not configured')
      const { website: _honeypot, ...rest } = form
      const { error } = await supabase.from('intake_forms').insert({
        child_first_name: form.child_first_name.trim(),
        child_last_name: form.child_last_name.trim(),
        child_dob: form.child_dob,
        guardian_name: form.guardian_name.trim(),
        guardian_phone: form.guardian_phone.trim(),
        guardian_email: form.guardian_email.trim(),
        services: form.services,
        referral_source: form.referral_source || null,
        funding: form.funding || null,
        consented: form.consent_collect,
        data: rest,
      })
      if (error) throw error
    },
    onSuccess: () => {
      setDone(true)
      window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    },
  })

  useEffect(() => {
    if (mounted.current) requestAnimationFrame(() => questionRef.current?.focus({ preventScroll: done }))
    else mounted.current = true
  }, [step, done])

  useEffect(() => {
    if (!isPartFilled || done) return
    const currentAddress = `${window.location.pathname}${window.location.search}${window.location.hash}`
    const message = 'You have a part-filled form. Leave this page and lose your answers?'
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }
    const onDocumentClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const target = event.target
      if (!(target instanceof Element)) return
      const anchor = target.closest('a[href]')
      if (!(anchor instanceof HTMLAnchorElement) || anchor.target === '_blank' || anchor.hasAttribute('download')) return
      const destination = new URL(anchor.href, window.location.href)
      if (destination.origin !== window.location.origin || destination.pathname === window.location.pathname) return
      if (!window.confirm(message)) {
        event.preventDefault()
        event.stopPropagation()
      }
    }
    const onPopState = (event: PopStateEvent) => {
      if (window.confirm(message)) return
      window.history.pushState(window.history.state, '', currentAddress)
      event.stopImmediatePropagation()
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    document.addEventListener('click', onDocumentClick, true)
    window.addEventListener('popstate', onPopState, true)
    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload)
      document.removeEventListener('click', onDocumentClick, true)
      window.removeEventListener('popstate', onPopState, true)
    }
  }, [isPartFilled, done])

  function update<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: '', submit: '' }))
    if (save.isError) save.reset()
  }

  function setText(key: TextField) {
    return (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      update(key, event.target.value)
    }
  }

  function focusFirstError(nextErrors: Record<string, string>, keys: string[]) {
    const first = keys.find((key) => nextErrors[key])
    const focusTarget: Record<string, string> = {
      services: 'service-choice-occupational-therapy',
      funding: 'funding-choice-0',
    }
    if (first) window.setTimeout(() => document.getElementById(focusTarget[first] ?? first)?.focus(), 0)
  }

  function validateStep(currentStep: number) {
    const nextErrors: Record<string, string> = {}
    if (currentStep === 0) {
      if (!form.child_first_name.trim()) nextErrors.child_first_name = 'Please add the child’s first name.'
      if (!form.child_last_name.trim()) nextErrors.child_last_name = 'Please add the child’s last name.'
      if (!form.child_dob) nextErrors.child_dob = 'Please add the child’s date of birth.'
      else if (form.child_dob > today) nextErrors.child_dob = 'Please enter a date in the past.'
    }
    if (currentStep === 1) {
      if (!form.guardian_name.trim()) nextErrors.guardian_name = 'Please add your full name.'
      if (!form.guardian_relationship.trim()) nextErrors.guardian_relationship = 'Please add your relationship to the child.'
      if (form.guardian_phone.replace(/\D/g, '').length < 8) nextErrors.guardian_phone = 'Please check the mobile number.'
      if (!/^\S+@\S+\.\S+$/.test(form.guardian_email.trim())) nextErrors.guardian_email = 'Please enter a valid email address.'
    }
    if (currentStep === 2) {
      if (!form.services.length) nextErrors.services = 'Please choose at least one service.'
      if (!form.concerns.trim()) nextErrors.concerns = 'Please tell us what you are noticing.'
    }
    if (currentStep === 4) {
      if (!form.funding) nextErrors.funding = 'Please choose a funding option.'
      if (!form.consent_collect) nextErrors.consent_collect = 'We need your consent to proceed.'
    }
    setErrors((current) => ({ ...current, ...nextErrors }))
    const keys = currentStep === 0
      ? ['child_first_name', 'child_last_name', 'child_dob']
      : currentStep === 1
        ? ['guardian_name', 'guardian_relationship', 'guardian_phone', 'guardian_email']
        : currentStep === 2
          ? ['services', 'concerns']
          : currentStep === 4
            ? ['funding', 'consent_collect']
            : []
    focusFirstError(nextErrors, keys)
    return Object.keys(nextErrors).length === 0
  }

  function nextStep() {
    if (!validateStep(step)) return
    setErrors({})
    setStep((current) => Math.min(current + 1, 4))
  }

  function previousStep() {
    if (save.isPending) return
    setErrors({})
    setStep((current) => Math.max(current - 1, 0))
  }

  function toggleService(value: string, label: string) {
    const selected = form.services.includes(value)
    update('services', selected ? form.services.filter((service) => service !== value) : [...form.services, value])
    setAnnouncement(`${label} ${selected ? 'removed' : 'selected'}.`)
  }

  function selectFunding(value: string, label: string) {
    update('funding', value)
    setAnnouncement(`${label} selected.`)
  }

  function changeReferralMode(referring: boolean) {
    setIsReferring(referring)
    update('referral_source', referring ? '' : 'Self / parent / guardian')
    if (!referring) {
      update('referrer_name', '')
      update('referrer_contact', '')
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (step !== 4 || save.isPending || !validateStep(4)) return
    if (form.website) return
    if (Date.now() - loadedAt < 4000) {
      setErrors((current) => ({ ...current, submit: 'Please wait a moment before sending your form.' }))
      return
    }
    save.mutate()
  }

  const stepCaption = STEP_CAPTIONS[step]

  return (
    <article className="intake-page">
      <Seo
        title={`Intake Form | ${SITE.name}`}
        description={`Start with ${SITE.name}: complete our online intake and referral form for your child.`}
        path="/intake-form"
      />
      <JourneyBanner step={step} done={done} />
      {!done ? (
        <div className="intake-content">
          <form onSubmit={submit} noValidate>
            <section aria-labelledby="intake-question" className="intake-step">
              <p className="intake-step-caption" role="status" aria-live="polite">{stepCaption}</p>
              <h2 id="intake-question" ref={questionRef} tabIndex={-1}>{questions[step]}</h2>
              {step === 0 && <p className="intake-step-hint">Boxes with * are needed. The rest is up to you.</p>}
              {step === 1 && <p className="intake-step-hint">We'll use these details to contact you.</p>}
              {step === 2 && <p className="intake-step-hint">Tap as many as you like.</p>}
              {step === 3 && <p className="intake-step-hint">You can skip this step. Short notes are fine, and please don't include full reports.</p>}
              {step === 4 && <p className="intake-step-hint">Tap the one that fits. Not sure is fine too.</p>}

              {step === 0 && (
                <div className="intake-fields-card">
                  <div className="intake-field-grid">
                    <Field id="child_first_name" label="First name" required error={errors.child_first_name}>
                      <input id="child_first_name" required className="intake-input" maxLength={200} autoComplete="off" value={form.child_first_name} onChange={setText('child_first_name')} aria-invalid={Boolean(errors.child_first_name)} aria-describedby={errors.child_first_name ? 'child_first_name-error' : undefined} />
                    </Field>
                    <Field id="child_last_name" label="Last name" required error={errors.child_last_name}>
                      <input id="child_last_name" required className="intake-input" maxLength={200} autoComplete="off" value={form.child_last_name} onChange={setText('child_last_name')} aria-invalid={Boolean(errors.child_last_name)} aria-describedby={errors.child_last_name ? 'child_last_name-error' : undefined} />
                    </Field>
                    <Field id="child_preferred_name" label="Likes to be called">
                      <input id="child_preferred_name" className="intake-input" maxLength={200} value={form.child_preferred_name} onChange={setText('child_preferred_name')} />
                    </Field>
                    <Field id="child_dob" label="Date of birth" required error={errors.child_dob}>
                      <input id="child_dob" required type="date" max={today} className="intake-input" value={form.child_dob} onChange={setText('child_dob')} aria-invalid={Boolean(errors.child_dob)} aria-describedby={errors.child_dob ? 'child_dob-error' : undefined} />
                    </Field>
                    <Field id="child_gender" label="Gender">
                      <select id="child_gender" className="intake-input" value={form.child_gender} onChange={setText('child_gender')}>
                        <option value="">Prefer not to say</option><option>Female</option><option>Male</option><option>Non-binary</option><option>Other</option>
                      </select>
                    </Field>
                    <Field id="child_school" label="School or childcare">
                      <input id="child_school" className="intake-input" maxLength={200} value={form.child_school} onChange={setText('child_school')} />
                    </Field>
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="intake-fields-card">
                  <div className="intake-role-toggle" role="group" aria-label="Your role">
                    <button type="button" aria-pressed={!isReferring} onClick={() => changeReferralMode(false)} className={!isReferring ? 'is-active' : ''}>I'm the parent or guardian</button>
                    <button type="button" aria-pressed={isReferring} onClick={() => changeReferralMode(true)} className={isReferring ? 'is-active' : ''}>I'm referring a child</button>
                  </div>
                  {isReferring && (
                    <div className="intake-field-grid mt-5">
                      <Field id="referral_source" label="Referrer type">
                        <select id="referral_source" className="intake-input" value={form.referral_source} onChange={setText('referral_source')}>
                          <option value="">Select</option>{REFERRERS.map((referrer) => <option key={referrer}>{referrer}</option>)}
                        </select>
                      </Field>
                      <Field id="referrer_name" label="Referrer's name">
                        <input id="referrer_name" className="intake-input" maxLength={200} value={form.referrer_name} onChange={setText('referrer_name')} />
                      </Field>
                      <Field id="referrer_contact" label="Referrer's contact">
                        <input id="referrer_contact" className="intake-input" maxLength={200} value={form.referrer_contact} onChange={setText('referrer_contact')} />
                      </Field>
                    </div>
                  )}
                  <div className="intake-field-grid mt-5">
                    <Field id="guardian_name" label="Full name" required error={errors.guardian_name}>
                      <input id="guardian_name" required className="intake-input" maxLength={200} autoComplete="name" value={form.guardian_name} onChange={setText('guardian_name')} aria-invalid={Boolean(errors.guardian_name)} aria-describedby={errors.guardian_name ? 'guardian_name-error' : undefined} />
                    </Field>
                    <Field id="guardian_relationship" label="Relationship to child" required error={errors.guardian_relationship}>
                      <input id="guardian_relationship" required className="intake-input" maxLength={200} placeholder="e.g. Mother" value={form.guardian_relationship} onChange={setText('guardian_relationship')} aria-invalid={Boolean(errors.guardian_relationship)} aria-describedby={errors.guardian_relationship ? 'guardian_relationship-error' : undefined} />
                    </Field>
                    <Field id="guardian_phone" label="Mobile" required error={errors.guardian_phone}>
                      <input id="guardian_phone" required type="tel" inputMode="tel" className="intake-input" maxLength={30} autoComplete="tel" value={form.guardian_phone} onChange={setText('guardian_phone')} aria-invalid={Boolean(errors.guardian_phone)} aria-describedby={errors.guardian_phone ? 'guardian_phone-error' : undefined} />
                    </Field>
                    <Field id="guardian_email" label="Email" required error={errors.guardian_email}>
                      <input id="guardian_email" required type="email" className="intake-input" maxLength={254} autoComplete="email" value={form.guardian_email} onChange={setText('guardian_email')} aria-invalid={Boolean(errors.guardian_email)} aria-describedby={errors.guardian_email ? 'guardian_email-error' : undefined} />
                    </Field>
                  </div>
                  <button type="button" className="intake-address-toggle" aria-expanded={addressOpen} onClick={() => setAddressOpen((open) => !open)}>
                    {addressOpen ? 'Hide address' : 'Add an address (if you like)'}
                  </button>
                  {addressOpen && (
                    <div className="intake-field-grid mt-4">
                      <Field id="address" label="Street address">
                        <input id="address" className="intake-input" maxLength={200} autoComplete="street-address" value={form.address} onChange={setText('address')} />
                      </Field>
                      <Field id="suburb" label="Suburb">
                        <input id="suburb" className="intake-input" maxLength={200} autoComplete="address-level2" value={form.suburb} onChange={setText('suburb')} />
                      </Field>
                      <Field id="state" label="State">
                        <select id="state" className="intake-input" value={form.state} onChange={setText('state')}>
                          <option value="">Select</option>{STATES.map((state) => <option key={state}>{state}</option>)}
                        </select>
                      </Field>
                      <Field id="postcode" label="Postcode">
                        <input id="postcode" inputMode="numeric" maxLength={4} className="intake-input" autoComplete="postal-code" value={form.postcode} onChange={setText('postcode')} />
                      </Field>
                    </div>
                  )}
                </div>
              )}

              {step === 2 && (
                <div className="intake-step-fields">
                  <div className="intake-choice-grid" role="group" aria-label="Services that would help" aria-describedby={errors.services ? 'services-error' : undefined}>
                    {SERVICE_CHOICES.map((choice) => {
                      const selected = form.services.includes(choice.value)
                      return (
                        <button
                          id={`service-choice-${choice.value}`}
                          key={choice.value}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => toggleService(choice.value, choice.label)}
                          className={`intake-choice${selected ? ' is-selected' : ''}`}
                        >
                          <img src={choice.image} alt="" aria-hidden="true" />
                          <span>{choice.label}</span>
                        </button>
                      )
                    })}
                  </div>
                  {errors.services && <p id="services-error" className="intake-error" role="alert">{errors.services}</p>}
                  <div className="intake-fields-card">
                    <Field id="concerns" label="What are you noticing?" required error={errors.concerns}>
                      <textarea id="concerns" required maxLength={2000} rows={4} className="intake-input" value={form.concerns} onChange={setText('concerns')} aria-invalid={Boolean(errors.concerns)} aria-describedby={errors.concerns ? 'concerns-error' : undefined} />
                    </Field>
                    <Field id="goals" label="What would you love to work towards?">
                      <textarea id="goals" maxLength={2000} rows={3} className="intake-input mt-5" value={form.goals} onChange={setText('goals')} />
                    </Field>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="intake-fields-card">
                  <div className="intake-field-grid">
                    <Field id="diagnosis" label="Diagnoses, if any">
                      <textarea id="diagnosis" maxLength={2000} rows={3} className="intake-input" value={form.diagnosis} onChange={setText('diagnosis')} />
                    </Field>
                    <Field id="other_providers" label="Other therapists or providers">
                      <textarea id="other_providers" maxLength={2000} rows={3} className="intake-input" value={form.other_providers} onChange={setText('other_providers')} />
                    </Field>
                    <Field id="medical_notes" label="Allergies, medical notes or anything we should know">
                      <textarea id="medical_notes" maxLength={2000} rows={3} className="intake-input" value={form.medical_notes} onChange={setText('medical_notes')} />
                    </Field>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="intake-fields-card">
                  <div className="intake-choice-grid intake-funding-grid" role="group" aria-label="How support will be funded" aria-describedby={errors.funding ? 'funding-error' : undefined}>
                    {FUNDING_CHOICES.map((choice, index) => (
                      <button
                        id={`funding-choice-${index}`}
                        key={choice.value}
                        type="button"
                        aria-pressed={form.funding === choice.value}
                        onClick={() => selectFunding(choice.value, choice.label)}
                        className={`intake-choice${form.funding === choice.value ? ' is-selected' : ''}`}
                      >
                        <img src={choice.image} alt="" aria-hidden="true" />
                        <span>{choice.label}</span>
                      </button>
                    ))}
                  </div>
                  {errors.funding && <p id="funding-error" className="intake-error" role="alert">{errors.funding}</p>}
                  {form.funding === 'NDIS (NDIA-managed)' && (
                    <p className="intake-orange-note">
                      We are not an NDIS registered provider yet, so we can't work with NDIA-managed plans. You can still send this form and we'll talk through your options.
                    </p>
                  )}
                  {form.funding.startsWith('NDIS') && (
                    <Field id="ndis_number" label="NDIS participant number (if you have it handy)">
                      <input id="ndis_number" maxLength={200} inputMode="numeric" className="intake-input" value={form.ndis_number} onChange={setText('ndis_number')} />
                    </Field>
                  )}
                  <section className="intake-consent">
                    <h3>Your okay</h3>
                    <label className="intake-checkbox-row">
                      <input
                        id="consent_collect"
                        type="checkbox"
                        required
                        checked={form.consent_collect}
                        onChange={(event) => update('consent_collect', event.target.checked)}
                        aria-invalid={Boolean(errors.consent_collect)}
                        aria-describedby={errors.consent_collect ? 'consent_collect-error' : undefined}
                      />
                      <span>
                        I consent to {SITE.name} collecting and storing this information, including health information about my child, to assess and provide services.
                        I am the parent or guardian, or I have their authority to submit this form. See our{' '}
                        <Link to="/privacy">Privacy Policy</Link>. <span aria-hidden="true">*</span>
                      </span>
                    </label>
                    {errors.consent_collect && <p id="consent_collect-error" className="intake-error">{errors.consent_collect}</p>}
                    <label className="intake-checkbox-row">
                      <input type="checkbox" checked={form.consent_contact} onChange={(event) => update('consent_contact', event.target.checked)} />
                      <span>It is okay to contact the referrer or other providers named above about my child.</span>
                    </label>
                  </section>
                </div>
              )}

              <div className="intake-hidden-field" aria-hidden="true">
                <label htmlFor="website">Website</label>
                <input id="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={setText('website')} />
              </div>
              <p className="sr-only" aria-live="polite">{announcement}</p>
              {(errors.submit || save.isError) && (
                <p className="intake-save-error" role="alert">
                  {errors.submit || 'We could not send your form. Please try again, or contact us on WhatsApp.'}
                </p>
              )}

              <div className="intake-actions">
                <button
                  type={step === 4 ? 'submit' : 'button'}
                  onClick={step === 4 ? undefined : nextStep}
                  disabled={save.isPending}
                  className="page-action-button"
                >
                  {step === 3 ? (hasStepFourNotes ? 'Next' : 'Skip this step') : step === 4 ? (save.isPending ? 'Sending…' : 'Send our form') : 'Next'}
                </button>
                {step > 0 && (
                  <button type="button" onClick={previousStep} disabled={save.isPending} className="intake-back-button">
                    <ArrowLeft aria-hidden="true" size={20} /> Back
                  </button>
                )}
              </div>
            </section>
          </form>
          {(site.phone || site.whatsapp) && <p className="intake-support">
            Need a hand? {site.phone && <a href={`tel:${site.phone.replace(/[^\d+]/g, '')}`}>Call {site.phone}</a>}{site.phone && site.whatsapp && ' or '}{site.whatsapp && <a href={wa()}>WhatsApp us</a>}
          </p>}
        </div>
      ) : (
        <section className="intake-success">
          <h2 ref={questionRef} tabIndex={-1}>What happens next</h2>
          <div className="steps-grid">
            <article className="step-card"><span className="step-number">1</span><div><h3>We read your form</h3><p>So you don't have to repeat yourself.</p></div></article>
            <article className="step-card"><span className="step-number">2</span><div><h3>We get in touch</h3><p>On the phone number or email you gave us.</p></div></article>
            <article className="step-card"><span className="step-number">3</span><div><h3>You choose the next step</h3><p>No obligation to go ahead.</p></div></article>
          </div>
        </section>
      )}
    </article>
  )
}
