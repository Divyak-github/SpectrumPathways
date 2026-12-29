import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { CheckCircle2 } from 'lucide-react'
import Seo from '../components/Seo'
import { SITE } from '../config'
import { supabase } from '../lib/supabase'
import { useContent } from '../lib/content'
const QUESTION_COUNT = 5

type CallbackForm = {
  ndis: string
  funding: string
  service: string
  childAge: string
  name: string
  phone: string
  email: string
  suburb: string
  callTime: string
}

function ChoiceGroup({
  legend,
  name,
  value,
  options,
  onChange,
}: {
  legend: string
  name: string
  value: string
  options: string[]
  onChange: (value: string) => void
}) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold">{legend} <span aria-hidden="true">*</span></legend>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {options.map((option) => (
          <label
            key={option}
            className={`flex cursor-pointer items-center rounded-xl border px-3 py-2 text-sm font-semibold transition focus-within:ring-2 focus-within:ring-brand ${
              value === option ? 'border-green bg-white' : 'border-sage bg-white hover:bg-white'
            }`}
          >
            <input
              className="radio-white-indicator mr-2"
              type="radio"
              name={name}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
              required
            />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export default function Callback() {
  const { callback } = useContent()
  const [step, setStep] = useState(0)
  const [form, setForm] = useState<CallbackForm>({
    ndis: '',
    funding: '',
    service: '',
    childAge: '',
    name: '',
    phone: '',
    email: '',
    suburb: '',
    callTime: '',
  })
  const [stepError, setStepError] = useState('')
  const [detailsErrors, setDetailsErrors] = useState<Partial<Record<keyof CallbackForm, string>>>({})
  const [done, setDone] = useState(false)
  const set = (key: keyof CallbackForm, value: string) => {
    setForm((current) => ({ ...current, [key]: value }))
    setDetailsErrors((current) => ({ ...current, [key]: '' }))
  }

  const save = useMutation({
    mutationFn: async () => {
      if (!supabase) throw new Error('Supabase is not configured')
      const concern = [
        `NDIS participant: ${form.ndis}`,
        `Funding: ${form.funding}`,
        `Looking for: ${form.service}`,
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
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
  })

  if (done) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-sage bg-cream p-8 text-center shadow-sm">
        <Seo title={`Callback request | ${SITE.name}`} description={`Ask ${SITE.name} to call you about support for your child.`} path="/callback" />
        <CheckCircle2 className="mx-auto text-teal" size={48} />
        <h1 className="mt-4 font-display text-3xl font-bold">Thanks, we have your request.</h1>
        <p className="mt-3">Our team will be in touch using the contact details you provided.</p>
      </div>
    )
  }

  const hasAnswer = (question: number) => {
    if (question === 0) return Boolean(form.ndis)
    if (question === 1) return Boolean(form.funding)
    if (question === 2) return Boolean(form.service)
    if (question === 3) return Boolean(form.childAge)
    if (question === 4) {
      return Boolean(
        form.name.trim() &&
        form.phone.replace(/\D/g, '').length >= 8 &&
        /^\S+@\S+\.\S+$/.test(form.email.trim()) &&
        form.suburb.trim() &&
        form.callTime,
      )
    }
    return false
  }
  const progress = Math.round(((step + (hasAnswer(step) ? 1 : 0)) / QUESTION_COUNT) * 100)

  function continueToNextQuestion(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setStepError('')
    setDetailsErrors({})
    if (!hasAnswer(step)) {
      if (step < 4) {
        setStepError('Please answer this question before continuing.')
        return
      }
    }
    if (step === 4) {
      const errors: Partial<Record<keyof CallbackForm, string>> = {}
      if (!form.name.trim()) errors.name = 'Enter your name.'
      if (form.phone.replace(/\D/g, '').length < 8) errors.phone = 'Enter a valid phone number.'
      if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errors.email = 'Enter a valid email address.'
      if (!form.suburb.trim()) errors.suburb = 'Enter your suburb.'
      if (!form.callTime) errors.callTime = 'Choose a preferred call time.'
      setDetailsErrors(errors)
      if (Object.keys(errors).length) {
        setStepError('Please check the highlighted fields.')
        return
      }
    }
    if (step < QUESTION_COUNT - 1) {
      setStep((current) => current + 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      save.mutate()
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <Seo
        title={`Request a call back | ${SITE.name}`}
        description={`Tell ${SITE.name} a little about your child and request a call back.`}
        path="/callback"
      />
      <div className="grid overflow-hidden rounded-3xl border border-sage bg-cream shadow-sm md:grid-cols-2">
        <aside className="bg-green p-5 text-cream md:p-6">
          <h1 className="font-display text-2xl font-bold md:text-3xl">Request a call back</h1>
          <p className="mt-3 text-base text-cream">A few quick questions help us understand what support you are looking for.</p>

          <h2 className="mt-8 font-display text-xl font-semibold">It starts with a quick conversation</h2>
          <ol className="mt-5 space-y-4">
            <li className="flex gap-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-sage font-display font-bold">1</span>
              <div>
                <h3 className="font-display font-semibold">We call you</h3>
                <p className="mt-1 text-sm text-cream">We listen to what you are noticing and answer your questions.</p>
              </div>
            </li>
            <li className="flex gap-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-sage font-display font-bold">2</span>
              <div>
                <h3 className="font-display font-semibold">We talk through options</h3>
                <p className="mt-1 text-sm text-cream">Together, we consider what kind of support could suit your child.</p>
              </div>
            </li>
            <li className="flex gap-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-sage font-display font-bold">3</span>
              <div>
                <h3 className="font-display font-semibold">You choose the next step</h3>
                <p className="mt-1 text-sm text-cream">There is no obligation to proceed after our conversation.</p>
              </div>
            </li>
          </ol>
        </aside>

        <section className="min-w-0 p-5 md:p-6">
          <h2 className="font-display text-xl font-bold">Tell us about your child</h2>
          <p className="mt-2 text-sm text-green">One question at a time. Your progress saves as you go.</p>
          <div className="mt-4">
            <div
              className="h-2 overflow-hidden rounded-full bg-sage"
              role="progressbar"
              aria-label="Callback form progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
              aria-valuetext={`${progress}% complete`}
            >
              <div className="h-full rounded-full bg-green transition-[width] duration-300" style={{ width: `${progress}%` }} />
            </div>
            <p className="mt-2 text-xs font-semibold text-green">Question {step + 1} of {QUESTION_COUNT}</p>
          </div>

          <form noValidate onSubmit={continueToNextQuestion} className="mt-5 space-y-4">
            {step === 0 && (
              <ChoiceGroup legend={callback.ndisQuestion} name="ndis" value={form.ndis} options={callback.ndisOptions} onChange={(value) => set('ndis', value)} />
            )}
            {step === 1 && (
              <ChoiceGroup legend={callback.fundingQuestion} name="funding" value={form.funding} options={callback.fundingOptions} onChange={(value) => set('funding', value)} />
            )}
            {step === 2 && (
              <ChoiceGroup legend={callback.serviceQuestion} name="service" value={form.service} options={callback.serviceOptions} onChange={(value) => set('service', value)} />
            )}
            {step === 3 && (
              <ChoiceGroup
                legend={callback.ageQuestion}
                name="childAge"
                value={form.childAge}
                options={callback.ageOptions}
                onChange={(value) => set('childAge', value)}
              />
            )}
            {step === 4 && (
              <div className="space-y-4">
                <label className="block text-sm font-semibold">
                  {callback.nameLabel} *
                  <input
                    required maxLength={200} autoComplete="name" aria-invalid={Boolean(detailsErrors.name)}
                    aria-describedby={detailsErrors.name ? 'callback-name-error' : undefined}
                    className="mt-2 w-full rounded-lg border border-ink/20 bg-cream px-3 py-2.5 font-normal focus:outline-none focus:ring-2 focus:ring-brand"
                    value={form.name} onChange={(e) => set('name', e.target.value)}
                  />
                  {detailsErrors.name && <span id="callback-name-error" className="mt-1 block text-xs font-semibold text-green">{detailsErrors.name}</span>}
                </label>
                <label className="block text-sm font-semibold">
                  {callback.phoneLabel} *
                  <input
                    required maxLength={30} type="tel" autoComplete="tel" inputMode="tel" aria-invalid={Boolean(detailsErrors.phone)}
                    aria-describedby={detailsErrors.phone ? 'callback-phone-error' : undefined}
                    className="mt-2 w-full rounded-lg border border-ink/20 bg-cream px-3 py-2.5 font-normal focus:outline-none focus:ring-2 focus:ring-brand"
                    value={form.phone} onChange={(e) => set('phone', e.target.value)}
                  />
                  {detailsErrors.phone && <span id="callback-phone-error" className="mt-1 block text-xs font-semibold text-green">{detailsErrors.phone}</span>}
                </label>
                <label className="block text-sm font-semibold">
                  {callback.emailLabel} *
                  <input
                    required maxLength={254} type="email" autoComplete="email" aria-invalid={Boolean(detailsErrors.email)}
                    aria-describedby={detailsErrors.email ? 'callback-email-error' : undefined}
                    className="mt-2 w-full rounded-lg border border-ink/20 bg-cream px-3 py-2.5 font-normal focus:outline-none focus:ring-2 focus:ring-brand"
                    value={form.email} onChange={(e) => set('email', e.target.value)}
                  />
                  {detailsErrors.email && <span id="callback-email-error" className="mt-1 block text-xs font-semibold text-green">{detailsErrors.email}</span>}
                </label>
                <label className="block text-sm font-semibold">
                  {callback.suburbLabel} *
                  <input
                    required maxLength={120} autoComplete="address-level2" aria-invalid={Boolean(detailsErrors.suburb)}
                    aria-describedby={detailsErrors.suburb ? 'callback-suburb-error' : undefined}
                    className="mt-2 w-full rounded-lg border border-ink/20 bg-cream px-3 py-2.5 font-normal focus:outline-none focus:ring-2 focus:ring-brand"
                    value={form.suburb} onChange={(e) => set('suburb', e.target.value)}
                  />
                  {detailsErrors.suburb && <span id="callback-suburb-error" className="mt-1 block text-xs font-semibold text-green">{detailsErrors.suburb}</span>}
                </label>
                <ChoiceGroup legend={callback.callTimeQuestion} name="callTime" value={form.callTime} options={callback.callTimeOptions} onChange={(value) => set('callTime', value)} />
                {detailsErrors.callTime && <p className="text-xs font-semibold text-green">{detailsErrors.callTime}</p>}
                <p className="text-sm text-green">
                  We will use these details to contact you about your request. See our <a href="/privacy" className="font-semibold underline">Privacy Policy</a>.
                </p>
              </div>
            )}
            {stepError && <p role="alert" className="border-l-4 border-orange pl-3 text-sm font-semibold text-green">{stepError}</p>}
            {save.isError && (
              <p role="alert" className="border-l-4 border-orange pl-3 text-sm font-semibold text-green">
                We could not send your request. Please try again or contact us by phone or WhatsApp.
              </p>
            )}
            <div className="flex flex-wrap gap-3">
              {step > 0 && (
                <button
                  type="button"
                  onClick={() => { setStep((current) => current - 1); setStepError(''); setDetailsErrors({}) }}
                  className="rounded-full border border-sage px-5 py-2.5 font-semibold text-green"
                >
                  Back
                </button>
              )}
              <button type="submit" disabled={save.isPending} className="rounded-full bg-brand px-5 py-2.5 font-semibold text-cream disabled:opacity-50">
                {save.isPending ? 'Sending…' : step === QUESTION_COUNT - 1 ? 'Book Consultation' : 'Continue'}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  )
}
