import { Link } from 'react-router-dom'
import { Clock, Facebook, Instagram, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { SITE } from '../config'
import { useContent, useWaLink } from '../lib/content'
import Logo, { SPECTRUM } from './Logo'

const heading = 'text-xs font-semibold uppercase tracking-[0.15em] text-white'
const item = 'transition hover:text-glow'

export default function Footer() {
  const { site, services, footer, layout } = useContent()
  const wa = useWaLink()
  const tel = `tel:${site.phone.replace(/[^\d+]/g, '')}`
  const directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.address)}`
  const hasSocial = Boolean(site.social.facebook || site.social.instagram)

  return (
    <footer className="mt-16 bg-night font-footer text-sm text-white/70">
      <div className="flex h-1">{SPECTRUM.map((c) => <span key={c} className="flex-1" style={{ background: c }} />)}</div>

      {/* Headline + calls to action */}
      <div className={`mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-6 px-4 py-12 ${layout.footer.ctaBand ? '' : 'hidden'}`}>
        <div>
          <h2 className="text-2xl font-bold text-white md:text-3xl">{footer.ctaHeadline}</h2>
          <p className="mt-2 max-w-md">{footer.ctaText}</p>
        </div>
        <div className="flex flex-wrap gap-3 font-semibold">
          <Link to="/intake-form" className="rounded-full bg-white px-6 py-3 text-night transition hover:bg-glow">Intake form</Link>
          <a href={wa()} className="inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3 text-white transition hover:border-glow hover:text-glow">
            <MessageCircle size={18} /> WhatsApp
          </a>
        </div>
      </div>

      {/* Link columns */}
      <div className="border-t border-white/10">
        <div className={`mx-auto grid max-w-5xl gap-10 px-4 py-12 sm:grid-cols-2 ${hasSocial ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
          <nav aria-label="Services">
            <h3 className={heading}>Services</h3>
            <ul className="mt-4 space-y-3">
              {services.map((s) => <li key={s.slug}><Link to={`/${s.slug}`} className={item}>{s.nav}</Link></li>)}
            </ul>
          </nav>

          <nav aria-label="About">
            <h3 className={heading}>About</h3>
            <ul className="mt-4 space-y-3">
              <li><Link to="/" className={item}>Home</Link></li>
              <li><Link to="/intake-form" className={item}>Intake form</Link></li>
              <li><Link to="/contact" className={item}>Contact</Link></li>
              <li><Link to="/privacy" className={item}>Privacy policy</Link></li>
            </ul>
          </nav>

          <div>
            <h3 className={heading}>Contact</h3>
            <ul className="mt-4 space-y-3">
              <li className="flex gap-2"><MapPin size={16} className="mt-0.5 shrink-0 text-glow" />
                <span>{site.address}<br /><a href={directions} target="_blank" rel="noreferrer" className={`underline ${item}`}>Get directions</a></span>
              </li>
              <li className="flex gap-2"><Phone size={16} className="mt-0.5 shrink-0 text-glow" /><a href={tel} className={item}>{site.phone}</a></li>
              <li className="flex gap-2"><Mail size={16} className="mt-0.5 shrink-0 text-glow" /><a href={`mailto:${site.email}`} className={item}>{site.email}</a></li>
              <li className="flex gap-2"><Clock size={16} className="mt-0.5 shrink-0 text-glow" /><span>{site.hours.map((h) => <span key={h} className="block">{h}</span>)}</span></li>
            </ul>
          </div>

          {hasSocial && (
            <div>
              <h3 className={heading}>Get social</h3>
              <div className="mt-4 flex gap-3">
                {site.social.facebook && <a href={site.social.facebook} target="_blank" rel="noreferrer" aria-label="Facebook" className="rounded-full border border-white/20 p-2.5 transition hover:border-glow hover:text-glow"><Facebook size={18} /></a>}
                {site.social.instagram && <a href={site.social.instagram} target="_blank" rel="noreferrer" aria-label="Instagram" className="rounded-full border border-white/20 p-2.5 transition hover:border-glow hover:text-glow"><Instagram size={18} /></a>}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs">
          <Link to="/" aria-label={`${SITE.name} home`}><Logo light /></Link>
          <p>© {SITE.name} {new Date().getFullYear()} · ABN {site.abn}</p>
          <p><Link to="/privacy" className={item}>Privacy</Link></p>
        </div>
      </div>
    </footer>
  )
}
