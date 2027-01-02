import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { ArrowDown, ArrowLeft } from 'lucide-react'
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

const CHOICE_IMAGES: Record<string, string> = {
  'Speech pathology': '/images/speech-pathology-icon.svg',
  'Occupational therapy': '/images/occupational-therapy-icon.svg',
  'Sensory gym': '/images/sensory-gym-icon.svg',
  'Functional nutrition': '/images/functional-nutrition-icon.svg',
  'More than one': '/images/more-than-one.svg',
  'Not sure yet': '/images/not-sure.svg',
  'Under 3': '/images/age-under-3.svg',
  '3 to 5': '/images/age-3-5.svg',
  '6 to 8': '/images/age-6-8.svg',
  '9 to 12': '/images/age-9-12.svg',
  '13 or over': '/images/age-13-or-over.svg',
  'Self-managed NDIS': '/images/fund-self.svg',
  'Plan-managed NDIS': '/images/fund-plan.svg',
  'Applying for the NDIS': '/images/fund-applying.svg',
  'Private, or not sure': '/images/fund-private.svg',
  Morning: '/images/call-morning.svg',
  Afternoon: '/images/call-afternoon.svg',
  Anytime: '/images/call-anytime.svg',
}

type CallbackForm = {
  service: string
  childAge: string
  funding: string
  callTime: string
  name: string
  phone: string
  suburb: string
  email: string
}

type ContactField = 'name' | 'phone' | 'suburb' | 'email'
type DetailsErrors = Partial<Record<ContactField, string>>

function imageFor(option: string) {
  return CHOICE_IMAGES[option] ?? '/images/not-sure.svg'
}

function ChoiceTile({
  label,
  selected,
  disabled = false,
  onClick,
}: {
  label: string
  selected: boolean
  disabled?: boolean
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onClick}
      className={`callback-choice callback-focusable${selected ? ' is-selected' : ''}`}
    >
      <span className="callback-choice-image">
        <img src={imageFor(label)} alt="" aria-hidden="true" />
      </span>
      <span className="callback-choice-label">{label}</span>
    </button>
  )
}

function phoneLink(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}

export default function Callback() {
  const { callback, site } = useContent()
  const whatsapp = useWaLink()
  const [step, setStep] = useState(0)
  const [advancing, setAdvancing] = useState(false)
  const [done, setDone] = useState(false)
  const [form, setForm] = useState<CallbackForm>({
    service: '',
    childAge: '',
    funding: '',
    callTime: '',
    name: '',
    phone: '',
    suburb: '',
    email: '',
  })
  const [detailsErrors, setDetailsErrors] = useState<DetailsErrors>({})
  const advanceTimer = useRef<number | undefined>(undefined)
  const questionRef = useRef<HTMLHeadingElement>(null)
  const contactRefs = useRef<Partial<Record<ContactField, HTMLInputElement>>>({})
  const hasMounted = useRef(false)

  const save = useMutation({
    mutationFn: async () => {
      if (!supabase) throw new Error('Supabase is not configured')
      const concern = [
        `Looking for: ${form.service}`,
        `Funding: ${form.funding}`,
        `Suburb: ${form.suburb.trim()}`,
        `Best time to call: ${form.callTime}`,
      ].join('\n')
      const { error } = await supabase.from('enquiries').insert({
        parent_name: form.name.trim(),
        email: form.email.trim() || null,
        phone: form.phone.trim(),
        child_age: form.childAge,
        concern,
        source: 'callback',
      })
      if (error) throw error
    },
    onSuccess: () => {
      setDone(true)
      window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    },
  })

  useEffect(() => {
    if (hasMounted.current) questionRef.current?.focus()
    else hasMounted.current = true
  }, [step, done])

  useEffect(() => () => {
    if (advanceTimer.current !== undefined) window.clearTimeout(advanceTimer.current)
  }, [])

  function setContact(key: ContactField, value: string) {
    setForm((current) => ({ ...current, [key]: value }))
    setDetailsErrors((current) => ({ ...current, [key]: undefined }))
    if (save.isError) save.reset()
  }

  function choose(field: 'service' | 'childAge' | 'funding' | 'callTime', value: string) {
    if (advancing) return
    setForm((current) => ({ ...current, [field]: value }))
    setAdvancing(true)
    const delay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 350
    advanceTimer.current = window.setTimeout(() => {
      setStep((current) => Math.min(current + 1, 4))
      setAdvancing(false)
    }, delay)
  }

  function goBack() {
    if (save.isPending) return
    setDetailsErrors({})
    setStep((current) => Math.max(current - 1, 0))
  }

  function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (save.isPending) return

    const errors: DetailsErrors = {}
    if (!form.name.trim()) errors.name = 'Please add your name.'
    if (form.phone.replace(/\D/g, '').length < 8) errors.phone = 'Please check your number.'
    if (!form.suburb.trim()) errors.suburb = 'Please add your suburb.'
    if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) errors.email = 'Please check your email.'
    setDetailsErrors(errors)
    const firstInvalid = (['name', 'phone', 'suburb', 'email'] as const).find((field) => errors[field])
    if (firstInvalid) {
      contactRefs.current[firstInvalid]?.focus()
      return
    }
    save.mutate()
  }

  const heading = done ? null : [
    callback.serviceQuestion,
    callback.ageQuestion,
    callback.fundingQuestion,
    callback.callTimeQuestion,
    "Who should we call?",
  ][step]
  const questionProgress = done ? 1 : Math.min(step / 4, 1)
  const treeCount = done ? 4 : Math.min(step, 4)
  const treePositions = [14, 35, 60, 82]
  const choices = step === 0
    ? callback.serviceOptions
    : step === 1
      ? callback.ageOptions
      : step === 2
        ? callback.fundingOptions
        : callback.callTimeOptions
  const choiceField = step === 0 ? 'service' : step === 1 ? 'childAge' : step === 2 ? 'funding' : 'callTime'
  const callTimePhrase = form.callTime === 'Morning' ? ' in the morning' : form.callTime === 'Afternoon' ? ' in the afternoon' : ''
  const successContact = `We'll call you on ${form.phone.trim()}${callTimePhrase}. We're open Monday to Friday, 9am to 5pm.`
  const progressStyle = { '--callback-progress': questionProgress } as CSSProperties

  return (
    <div className="callback-page">
      <Seo
        title={`Request a call back | ${SITE.name}`}
        description={`Tell ${SITE.name} a little about your child and request a call back.`}
        path="/callback"
      />

      <header className="callback-banner" style={progressStyle}>
        <img
          src="/images/sun.svg"
          alt=""
          aria-hidden="true"
          className="callback-sun"
          style={{ bottom: `${24 + questionProgress * 15}px` }}
        />
        <div className="callback-banner-inner">
          <div className="callback-banner-copy">
            <h1>{done ? "You're all set" : "Let's take this journey together"}</h1>
            <p>{done ? 'Thanks for telling us about your child.' : "Four quick taps, then we'll call you."}</p>
          </div>
        </div>
        <div className="callback-hills" aria-hidden="true" />
        <div className="callback-trees" aria-hidden="true">
          {treePositions.slice(0, treeCount).map((left, index) => (
            <img
              key={index}
              src={index % 2 === 0 ? '/images/tree-orange.svg' : '/images/tree-teal.svg'}
              alt=""
              className="callback-tree"
              style={{ left: `${left}%` }}
            />
          ))}
        </div>
        <div className="callback-road" aria-hidden="true">
          <img
            src="/images/toy-car.svg"
            alt=""
            className="callback-car"
            style={{ left: `${8 + questionProgress * 78}%` }}
          />
        </div>
      </header>

      <div className="callback-flow">
        {!done ? (
          <section aria-labelledby="callback-question" className="callback-step">
            <p className="callback-step-caption">{STEP_CAPTIONS[step]}</p>
            <h2 id="callback-question" ref={questionRef} tabIndex={-1} className="callback-question">
              {heading}
            </h2>

            {step < 4 ? (
              <>
                {step === 0 && (
                  <p className="callback-instruction">
                    <ArrowDown size={20} aria-hidden="true" />
                    <span>Tap a picture to get started</span>
                  </p>
                )}
                <div
                  className="callback-choice-grid"
                  style={{
                    '--choice-columns': Math.min(choices.length, 6),
                    '--tablet-columns': Math.min(choices.length, 3),
                  } as CSSProperties}
                  role="group"
                  aria-label={heading ?? undefined}
                >
                  {choices.map((option) => (
                    <ChoiceTile
                      key={option}
                      label={option}
                      selected={form[choiceField] === option}
                      disabled={advancing}
                      onClick={() => choose(choiceField, option)}
                    />
                  ))}
                </div>
              </>
            ) : (
              <form onSubmit={submitRequest} noValidate>
                <div className="callback-details-card">
                  <div className="callback-contact-grid">
                    <label className="callback-field">
                      <span>{callback.nameLabel} <span aria-hidden="true">*</span></span>
                      <input
                        ref={(input) => { contactRefs.current.name = input ?? undefined }}
                        required
                        maxLength={200}
                        autoComplete="name"
                        aria-invalid={Boolean(detailsErrors.name)}
                        aria-describedby={detailsErrors.name ? 'callback-name-error' : undefined}
                        value={form.name}
                        onChange={(event) => setContact('name', event.target.value)}
                      />
                      {detailsErrors.name && <span id="callback-name-error" className="callback-error">{detailsErrors.name}</span>}
                    </label>
                    <label className="callback-field">
                      <span>{callback.phoneLabel} <span aria-hidden="true">*</span></span>
                      <input
                        ref={(input) => { contactRefs.current.phone = input ?? undefined }}
                        required
                        maxLength={30}
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        aria-invalid={Boolean(detailsErrors.phone)}
                        aria-describedby={detailsErrors.phone ? 'callback-phone-error' : undefined}
                        value={form.phone}
                        onChange={(event) => setContact('phone', event.target.value)}
                      />
                      {detailsErrors.phone && <span id="callback-phone-error" className="callback-error">{detailsErrors.phone}</span>}
                    </label>
                    <label className="callback-field">
                      <span>{callback.suburbLabel} <span aria-hidden="true">*</span></span>
                      <input
                        ref={(input) => { contactRefs.current.suburb = input ?? undefined }}
                        required
                        maxLength={120}
                        autoComplete="address-level2"
                        aria-invalid={Boolean(detailsErrors.suburb)}
                        aria-describedby={detailsErrors.suburb ? 'callback-suburb-error' : undefined}
                        value={form.suburb}
                        onChange={(event) => setContact('suburb', event.target.value)}
                      />
                      {detailsErrors.suburb && <span id="callback-suburb-error" className="callback-error">{detailsErrors.suburb}</span>}
                    </label>
                    <label className="callback-field">
                      <span>{callback.emailLabel}</span>
                      <input
                        ref={(input) => { contactRefs.current.email = input ?? undefined }}
                        maxLength={254}
                        type="email"
                        autoComplete="email"
                        aria-invalid={Boolean(detailsErrors.email)}
                        aria-describedby={detailsErrors.email ? 'callback-email-error' : undefined}
                        value={form.email}
                        onChange={(event) => setContact('email', event.target.value)}
                      />
                      {detailsErrors.email && <span id="callback-email-error" className="callback-error">{detailsErrors.email}</span>}
                    </label>
                  </div>
                  <p className="callback-privacy">
                    We will use these details to contact you about your request. See our <a href="/privacy">Privacy Policy</a>.
                  </p>
                  {save.isError && (
                    <p role="alert" className="callback-save-error">
                      We could not send your request. Please try again or contact us by phone or WhatsApp.
                    </p>
                  )}
                  <button type="submit" disabled={save.isPending} className="callback-submit callback-focusable">
                    {save.isPending ? 'Sending…' : 'Call me back'}
                  </button>
                </div>
              </form>
            )}

            <div className="callback-support">
              {step > 0 && (
                <button type="button" onClick={goBack} disabled={save.isPending} className="callback-back callback-focusable">
                  <ArrowLeft size={18} aria-hidden="true" />
                  Back
                </button>
              )}
              {(site.phone || site.whatsapp) && <p className="callback-talk">
                Rather talk now? {site.phone && <a href={phoneLink(site.phone)}>Call {site.phone}</a>}{site.phone && site.whatsapp && ' or '}{site.whatsapp && <a href={whatsapp()}>WhatsApp us</a>}
              </p>}
              <div className="callback-process">
                <article>
                  <span className="callback-process-number">1</span>
                  <div><h3>We call you</h3><p>We listen and answer your questions.</p></div>
                </article>
                <article>
                  <span className="callback-process-number">2</span>
                  <div><h3>We talk through options</h3><p>What kind of support could suit your child.</p></div>
                </article>
                <article>
                  <span className="callback-process-number">3</span>
                  <div><h3>You choose the next step</h3><p>No obligation to go ahead.</p></div>
                </article>
              </div>
            </div>
          </section>
        ) : (
          <section aria-labelledby="callback-question" className="callback-success">
            <h2 id="callback-question" ref={questionRef} tabIndex={-1}>We have your request, {form.name.trim()}</h2>
            <p>{successContact}</p>
            <div className="callback-summary-grid" role="list" aria-label="Your answers">
              {[form.service, form.childAge, form.funding, form.callTime].map((answer) => (
                <div key={answer} className="callback-summary-tile" role="listitem">
                  <span className="callback-choice-image"><img src={imageFor(answer)} alt="" aria-hidden="true" /></span>
                  <span className="callback-choice-label">{answer}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
