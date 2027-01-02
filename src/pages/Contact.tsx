import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PageBanner from '../components/PageBanner'
import Seo from '../components/Seo'
import { SITE } from '../config'
import { useContent, useWaLink } from '../lib/content'

const DAYS = [
  { short: 'Mon', full: 'Monday' },
  { short: 'Tue', full: 'Tuesday' },
  { short: 'Wed', full: 'Wednesday' },
  { short: 'Thu', full: 'Thursday' },
  { short: 'Fri', full: 'Friday' },
  { short: 'Sat', full: 'Saturday' },
  { short: 'Sun', full: 'Sunday' },
]

type DayHours = { open: boolean; start: number | null; end: number | null }

function dayIndex(value: string) {
  const key = value.slice(0, 3).toLowerCase()
  return DAYS.findIndex((day) => day.short.toLowerCase() === key)
}

function toMinutes(hour: string, minute: string | undefined, period?: string) {
  let hours = Number(hour)
  const minutes = Number(minute ?? 0)
  if (period) {
    hours %= 12
    if (period.toLowerCase() === 'pm') hours += 12
  }
  return hours * 60 + minutes
}

function readOpeningHours(lines: string[]): DayHours[] {
  const schedule = DAYS.map((): DayHours => ({ open: false, start: null, end: null }))
  const dayToken = /\b(mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)\b/gi
  const rangeToken = /\b(mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)\s*(?:to|[-–—])\s*(mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)\b/i
  const timeRange = /(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\s*(?:to|[-–—])\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i

  for (const rawLine of lines) {
    if (/\[[^\]]*\]/.test(rawLine)) continue
    const line = rawLine.replace(/\[[^\]]*\]/g, '').trim()
    if (!line) continue
    const isClosed = /\b(closed|not open)\b/i.test(line)
    const range = line.match(rangeToken)
    let days: number[] = []
    if (range) {
      const first = dayIndex(range[1])
      const last = dayIndex(range[2])
      if (first >= 0 && last >= 0) {
        for (let day = first; ; day = (day + 1) % DAYS.length) {
          days.push(day)
          if (day === last) break
        }
      }
    } else {
      let match: RegExpExecArray | null
      while ((match = dayToken.exec(line)) !== null) {
        const index = dayIndex(match[1])
        if (index >= 0 && !days.includes(index)) days.push(index)
      }
      dayToken.lastIndex = 0
    }
    if (!days.length) continue

    const times = line.match(timeRange)
    let start: number | null = null
    let end: number | null = null
    if (!isClosed && times) {
      const startPeriod = times[3] ?? (times[6]?.toLowerCase() === 'pm' ? 'am' : undefined)
      start = toMinutes(times[1], times[2], startPeriod)
      end = toMinutes(times[4], times[5], times[6])
      if (end <= start && !times[6] && !times[3]) end += 12 * 60
    }

    for (const day of days) {
      schedule[day] = { open: !isClosed, start, end }
    }
  }
  return schedule
}

function melbourneTime(date: Date) {
  const parts = new Intl.DateTimeFormat('en-AU', {
    timeZone: 'Australia/Melbourne',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? ''
  return { day: dayIndex(get('weekday')), minutes: Number(get('hour')) * 60 + Number(get('minute')) }
}

function timeLabel(minutes: number | null) {
  if (minutes === null) return ''
  const hour24 = Math.floor(minutes / 60) % 24
  const minute = minutes % 60
  const hour = hour24 % 12 || 12
  const period = hour24 >= 12 ? 'pm' : 'am'
  return `${hour}${minute ? `:${String(minute).padStart(2, '0')}` : ''}${period}`
}

export default function Contact() {
  const { site } = useContent()
  const wa = useWaLink()
  const [now, setNow] = useState(() => new Date())
  const schedule = readOpeningHours(site.hours)
  const localTime = melbourneTime(now)
  const today = schedule[localTime.day]
  const isOpenNow = Boolean(today?.open && today.start !== null && today.end !== null && localTime.minutes >= today.start && localTime.minutes < today.end)
  const displayedHours = site.hours
    .filter((line) => !/\[[^\]]*\]/.test(line))
    .map((line) => line.trim())
    .filter(Boolean)

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <article className="public-page">
      <Seo title={`Contact | ${SITE.name}`} description={`Contact ${SITE.name} by phone, email or WhatsApp.`} path="/contact" />
      <PageBanner
        eyebrow={displayedHours.length ? (isOpenNow ? "We're usually here at this time" : "We're away right now. Leave us a message") : undefined}
        title="Say hello, your way"
        text="We would love to hear from you. Choose whichever way suits you best."
        image="/images/contact-banner.svg"
        imageAlt="A phone, message, call and email"
      />
      <div className="page-content space-y-8">
        <section>
          <h2>Pick your favourite</h2>
          <div className="contact-method-grid">
            {site.whatsapp && <a href={wa()} className="contact-method">
              <img src="/images/contact-message.svg" alt="" loading="lazy" decoding="async" />
              <h3>WhatsApp</h3>
              <p>Great for a quick question</p>
              <span>Message us</span>
            </a>}
            {site.phone && <a href={`tel:${site.phone.replace(/[^\d+]/g, '')}`} className="contact-method">
              <img src="/images/contact-call.svg" alt="" loading="lazy" decoding="async" />
              <h3>Call</h3>
              <p>Talk it through with us</p>
              <span>{site.phone}</span>
            </a>}
            <Link to="/callback" className="contact-method">
              <img src="/images/contact-callback.svg" alt="" loading="lazy" decoding="async" />
              <h3>Call back</h3>
              <p>Four taps, then we'll call you</p>
              <span>Request a call back</span>
            </Link>
            {site.email && <a href={`mailto:${site.email}`} className="contact-method">
              <img src="/images/contact-email.svg" alt="" loading="lazy" decoding="async" />
              <h3>Email</h3>
              <p>Write when it suits you</p>
              <span>Email us</span>
            </a>}
          </div>
          <p className="mt-5">Please don't send reports or medical details by message or email. We'll arrange a safer way if we need them.</p>
        </section>

        <div className="contact-details-grid">
          <section className="contact-hours-tile">
            <h2>When we're here</h2>
            <p className="mt-3">
              {displayedHours.length ? `${displayedHours.join(' · ')}. Message any time and we'll reply when we're back.` : 'Opening hours are not available yet.'}
            </p>
            {displayedHours.length > 0 && <div className="opening-days" aria-label="Opening hours by day">
              {DAYS.map((day, index) => {
                const hours = schedule[index]
                const hoursLabel = hours.open
                  ? (hours.start !== null && hours.end !== null ? `${timeLabel(hours.start)} to ${timeLabel(hours.end)}` : 'Open')
                  : 'Closed'
                return (
                  <div
                    key={day.short}
                    aria-label={`${day.full}: ${hoursLabel}`}
                    className={`opening-day${hours.open ? ' is-open' : ' is-closed'}${localTime.day === index ? ' is-today' : ''}`}
                  >
                    <strong>{day.short}</strong>
                    <span>{hoursLabel}</span>
                  </div>
                )
              })}
            </div>}
          </section>
          <section className="centre-tile">
            <img src="/images/our-centre.svg" alt="Two staff members welcoming a child at the centre" loading="lazy" decoding="async" />
            <div>
              <h2>Our centre</h2>
              <p className="mt-2">We're based in Melbourne's south-east. We'll share the address here when it is available.</p>
            </div>
          </section>
        </div>
      </div>
    </article>
  )
}
