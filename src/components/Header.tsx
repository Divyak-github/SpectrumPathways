import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ChevronDown, Clock, Mail, Menu, MessageCircle, Phone, X } from 'lucide-react'
import { SITE } from '../config'
import { useContent, useWaLink } from '../lib/content'
import Logo from './Logo'

const link = ({ isActive }: { isActive: boolean }) => (isActive ? 'text-brand' : 'hover:text-brand')

export default function Header() {
  const { site, services, layout } = useContent()
  const wa = useWaLink()
  const tel = `tel:${site.phone.replace(/[^\d+]/g, '')}`
  const [mobile, setMobile] = useState(false)
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => { setMobile(false); setOpen(false) }, [pathname])
  useEffect(() => {
    const onDown = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); setMobile(false) } }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [])

  return (
    <header className="sticky top-0 z-30">
      {/* Top contact bar */}
      <div className={`bg-ink text-xs text-white ${layout.header.topBar ? '' : 'hidden'}`}>
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-1.5">
          <span className="hidden items-center gap-1 sm:inline-flex"><Clock size={13} /> {site.hours[0]}</span>
          <div className="ml-auto flex items-center gap-4">
            <a href={tel} className="inline-flex items-center gap-1 hover:underline"><Phone size={13} /> {site.phone}</a>
            <a href={`mailto:${site.email}`} className="hidden items-center gap-1 hover:underline md:inline-flex"><Mail size={13} /> {site.email}</a>
          </div>
        </div>
      </div>

      {/* Main menu */}
      <div className="border-b border-ink/10 bg-mist/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" aria-label={`${SITE.name} home`}><Logo /></Link>

          <nav aria-label="Main" className="hidden items-center gap-6 text-sm font-semibold lg:flex">
            <NavLink to="/" end className={link}>Home</NavLink>
            <div ref={box} className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
              <button aria-expanded={open} aria-haspopup="true" onClick={() => setOpen(!open)} className="inline-flex items-center gap-1 hover:text-brand">
                Services <ChevronDown size={16} className={`transition ${open ? 'rotate-180' : ''}`} />
              </button>
              {open && (
                <ul className="absolute left-0 top-full w-64 rounded-xl border border-ink/10 bg-white p-2 shadow-lg">
                  {services.map((s) => (
                    <li key={s.slug}>
                      <Link to={`/${s.slug}`} className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-mist">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.accent }} />{s.nav}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <NavLink to="/contact" className={link}>Contact</NavLink>
          </nav>

          <div className="hidden items-center gap-3 text-sm lg:flex">
            <Link to="/intake-form" className={`rounded-full border-2 border-brand px-4 py-1.5 font-semibold text-brand hover:bg-brand hover:text-white ${layout.header.intakeButton ? '' : 'hidden'}`}>Intake form</Link>
            <a href={wa()} className="inline-flex items-center gap-1 rounded-full bg-glow px-4 py-2 font-semibold"><MessageCircle size={16} /> WhatsApp</a>
          </div>

          <button
            className="rounded-lg p-2 hover:bg-white lg:hidden"
            aria-label={mobile ? 'Close menu' : 'Open menu'} aria-expanded={mobile}
            onClick={() => setMobile(!mobile)}
          >
            {mobile ? <X /> : <Menu />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobile && (
          <nav aria-label="Mobile" className="border-t border-ink/10 lg:hidden">
            <div className="mx-auto max-w-5xl space-y-1 px-4 py-4 font-semibold">
              <Link to="/" className="block py-2">Home</Link>
              <p className="pt-2 text-xs uppercase tracking-wide text-ink/60">Services</p>
              {services.map((s) => (
                <Link key={s.slug} to={`/${s.slug}`} className="flex items-center gap-3 py-2 pl-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.accent }} />{s.nav}
                </Link>
              ))}
              <Link to="/contact" className="block py-2">Contact</Link>
              <div className="flex flex-col gap-2 pt-3">
                <Link to="/intake-form" className={`rounded-full border-2 border-brand px-4 py-2 text-center text-brand ${layout.header.intakeButton ? '' : 'hidden'}`}>Intake form</Link>
                <a href={wa()} className="inline-flex items-center justify-center gap-1 rounded-full bg-glow px-4 py-2.5"><MessageCircle size={16} /> WhatsApp us</a>
              </div>
            </div>
          </nav>
        )}
      </div>
    </header>
  )
}
