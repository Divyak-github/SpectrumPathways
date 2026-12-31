import { Link, useLocation } from 'react-router-dom'
import { Clock, Facebook, Instagram, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { SITE } from '../config'
import { useContent, useWaLink } from '../lib/content'
import Logo, { SPECTRUM } from './Logo'

const heading = '!text-base font-semibold uppercase tracking-[0.15em] text-cream'
const item = 'inline-flex min-h-12 items-center transition hover:underline'
const withoutPlaceholder = (value: string) => /\[[^\]]*\]/.test(value) ? '' : value

export default function Footer() {
  const { site, services, footer, layout } = useContent()
  const isHome = useLocation().pathname === '/'
  const wa = useWaLink()
  const tel = `tel:${site.phone.replace(/[^\d+]/g, '')}`
  const directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.address)}`
  const address = withoutPlaceholder(site.address)
  const phone = withoutPlaceholder(site.phone)
  const email = withoutPlaceholder(site.email)
  const hours = site.hours.map(withoutPlaceholder).filter(Boolean)
  const abn = withoutPlaceholder(site.abn) || '54 704 822 702'
  const hasSocial = Boolean(site.social.facebook || site.social.instagram)
  const columnCount = [
    layout.footer.services,
    layout.footer.about,
    layout.footer.contact && Boolean(address || phone || email || hours.length),
    layout.footer.social && hasSocial,
  ].filter(Boolean).length
  const columnGrid = columnCount <= 1
    ? 'grid-cols-1'
    : columnCount === 2
      ? 'grid-cols-1 sm:grid-cols-2'
      : columnCount === 3
        ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
  const showFooter = (layout.footer.spectrumBar && !isHome) || (layout.footer.ctaBand && !isHome) || columnCount > 0 || layout.footer.bottomBar
  if (!showFooter) return null

  return (
    <footer className="bg-green font-footer text-[15px] leading-relaxed text-cream">
      {layout.footer.spectrumBar && !isHome && (
        <div className="flex h-1">{SPECTRUM.map((c) => <span key={c} className="flex-1" style={{ background: c }} />)}</div>
      )}

      {/* Headline + calls to action */}
      {layout.footer.ctaBand && !isHome && (
        <div className="mx-auto flex max-w-[1140px] flex-wrap items-center justify-between gap-6 px-6 py-10">
          <div>
            <h2 className="text-2xl font-bold text-cream md:text-3xl">{footer.ctaHeadline}</h2>
            <p className="mt-2 max-w-md">{footer.ctaText}</p>
          </div>
          <div className="flex flex-wrap gap-3 font-semibold">
            <Link to="/callback" className="rounded-full bg-cream px-6 py-3 text-green transition hover:bg-[#E1ECDC]">Book Consultation</Link>
            <Link to="/intake-form" className="rounded-full border border-cream px-6 py-3 text-cream transition hover:bg-cream hover:text-green">Intake form</Link>
            <a href={wa()} className="inline-flex items-center gap-2 rounded-full border border-cream px-6 py-3 text-cream transition hover:bg-cream hover:text-green">
              <MessageCircle size={18} className="text-orange" /> WhatsApp
            </a>
          </div>
        </div>
      )}

      {/* Link columns */}
      {columnCount > 0 && (
        <div className="border-t border-sage/50">
          <div className={`mx-auto grid max-w-[1140px] gap-10 px-6 py-10 ${columnGrid}`}>
            {layout.footer.services && <nav aria-label="Services">
              <h3 className={heading}>Services</h3>
              <ul className="mt-4 space-y-3">
                {services.map((s) => <li key={s.slug}><Link to={`/${s.slug}`} className={item}>{s.nav}</Link></li>)}
              </ul>
            </nav>}

            {layout.footer.about && <nav aria-label="About">
              <h3 className={heading}>About</h3>
              <ul className="mt-4 space-y-3">
                <li><Link to="/" className={item}>Home</Link></li>
                <li><Link to="/about" className={item}>About</Link></li>
                <li><Link to="/intake-form" className={item}>Intake form</Link></li>
                <li><Link to="/callback" className={item}>Request a call back</Link></li>
                <li><Link to="/contact" className={item}>Contact</Link></li>
                <li><Link to="/privacy" className={item}>Privacy policy</Link></li>
              </ul>
            </nav>}

            {layout.footer.contact && <div>
              <h3 className={heading}>Contact</h3>
              <ul className="mt-4 space-y-3">
                {address && <li className="flex gap-2"><MapPin size={16} className="mt-0.5 shrink-0 text-cream" />
                  <span>{address}<br /><a href={directions} target="_blank" rel="noreferrer" className={`underline ${item}`}>Get directions</a></span>
                </li>}
                {phone && <li className="flex gap-2"><Phone size={16} className="mt-0.5 shrink-0 text-cream" /><a href={tel} className={item}>{phone}</a></li>}
                {email && <li className="flex gap-2"><Mail size={16} className="mt-0.5 shrink-0 text-cream" /><a href={`mailto:${email}`} className={item}>{email}</a></li>}
                {hours.length > 0 && <li className="flex gap-2"><Clock size={16} className="mt-0.5 shrink-0 text-cream" /><span>{hours.map((h) => <span key={h} className="block">{h}</span>)}</span></li>}
              </ul>
            </div>}

            {layout.footer.social && hasSocial && (
              <div>
                <h3 className={heading}>Get social</h3>
                <div className="mt-4 flex gap-3">
                  {site.social.facebook && <a href={site.social.facebook} target="_blank" rel="noreferrer" aria-label="Facebook" className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-full border border-cream/20 p-2.5 transition hover:border-orange hover:text-cream"><Facebook size={18} /></a>}
                  {site.social.instagram && <a href={site.social.instagram} target="_blank" rel="noreferrer" aria-label="Instagram" className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-full border border-cream/20 p-2.5 transition hover:border-orange hover:text-cream"><Instagram size={18} /></a>}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bottom bar */}
      {layout.footer.bottomBar && (
        <div className="border-t border-sage/50">
          <div className="mx-auto flex max-w-[1140px] flex-wrap items-center justify-between gap-4 px-6 py-6 text-[15px]">
            <Link to="/" aria-label={`${SITE.name} home`} className="inline-flex min-h-12 items-center"><Logo light /></Link>
            <p>© {SITE.name} {new Date().getFullYear()} · ABN {abn}</p>
            <p><Link to="/privacy" className={item}>Privacy</Link></p>
          </div>
        </div>
      )}
    </footer>
  )
}
