import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ChevronDown, Clock, Mail, Menu, Phone, X } from 'lucide-react'
import { SITE } from '../config'
import { useContent } from '../lib/content'
import Logo from './Logo'

const link = ({ isActive }: { isActive: boolean }) => (isActive ? 'border-b-[3px] border-orange text-brand' : 'border-b-[3px] border-transparent hover:text-brand')

export default function Header() {
  const { site, services, layout } = useContent()
  const tel = `tel:${site.phone.replace(/[^\d+]/g, '')}`
  const [mobile, setMobile] = useState(false)
  const [open, setOpen] = useState(false)
  const [aboutOpen, setAboutOpen] = useState(false)
  const { pathname } = useLocation()
  const box = useRef<HTMLDivElement>(null)
  const aboutBox = useRef<HTMLDivElement>(null)

  useEffect(() => { setMobile(false); setOpen(false); setAboutOpen(false) }, [pathname])
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false)
      if (aboutBox.current && !aboutBox.current.contains(e.target as Node)) setAboutOpen(false)
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); setAboutOpen(false); setMobile(false) } }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [])

  function desktopMenuItem(item: string) {
    if (item === 'home') return <NavLink key={item} to="/" end className={link}>Home</NavLink>
    if (item === 'about') return (
      <div key={item} ref={aboutBox} className="relative flex items-center" onMouseEnter={() => setAboutOpen(true)} onMouseLeave={() => setAboutOpen(false)}>
        <NavLink to="/about" className={link}>About</NavLink>
        <button type="button" aria-label="About submenu" aria-expanded={aboutOpen} aria-controls="about-submenu"
          onClick={() => setAboutOpen(!aboutOpen)} className="p-1">
          <ChevronDown size={16} className={`transition motion-reduce:transition-none ${aboutOpen ? 'rotate-180' : ''}`} />
        </button>
        {aboutOpen && <ul id="about-submenu" className="absolute left-0 top-full w-48 rounded-xl border border-sage bg-cream p-2 shadow-lg">
          <li><Link to="/careers" className="block rounded-lg px-3 py-2 hover:bg-mist">Careers</Link></li>
          <li><Link to="/blog" className="block rounded-lg px-3 py-2 hover:bg-mist">Parent guides</Link></li>
        </ul>}
      </div>
    )
    if (item === 'family-guidance') return <NavLink key={item} to="/family-guidance" className={link}>Family guidance</NavLink>
    if (item === 'contact') return <NavLink key={item} to="/contact" className={link}>Contact</NavLink>
    if (item === 'intake') {
      return layout.header.intakeButton ? <NavLink key={item} to="/intake-form" className={link}>Intake form</NavLink> : null
    }
    if (item === 'services') {
      return (
        <div key={item} ref={box} className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
          <button aria-expanded={open} aria-haspopup="true" onClick={() => setOpen(!open)} className="inline-flex items-center gap-1 hover:text-brand">
            Services <ChevronDown size={16} className={`transition ${open ? 'rotate-180' : ''}`} />
          </button>
          {open && (
            <ul className="absolute left-0 top-full w-64 rounded-xl border border-sage bg-cream p-2 shadow-lg">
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
      )
    }
    return null
  }

  function mobileMenuItem(item: string) {
    if (item === 'home') return <NavLink key={item} to="/" end className={({ isActive }) => `block py-2 ${isActive ? 'text-brand' : ''}`}>Home</NavLink>
    if (item === 'about') return (
      <div key={item}>
        <NavLink to="/about" className={({ isActive }) => `block py-2 ${isActive ? 'text-brand' : ''}`}>About</NavLink>
        <NavLink to="/careers" className={({ isActive }) => `block py-2 pl-4 ${isActive ? 'text-brand' : ''}`}>Careers</NavLink>
        <NavLink to="/blog" className={({ isActive }) => `block py-2 pl-4 ${isActive ? 'text-brand' : ''}`}>Parent guides</NavLink>
      </div>
    )
    if (item === 'family-guidance') return <NavLink key={item} to="/family-guidance" className={({ isActive }) => `block py-2 ${isActive ? 'text-brand' : ''}`}>Family guidance</NavLink>
    if (item === 'contact') return <NavLink key={item} to="/contact" className={({ isActive }) => `block py-2 ${isActive ? 'text-brand' : ''}`}>Contact</NavLink>
    if (item === 'intake') {
      return layout.header.intakeButton
        ? <NavLink key={item} to="/intake-form" className={({ isActive }) => `block py-2 ${isActive ? 'text-brand' : ''}`}>Intake form</NavLink>
        : null
    }
    if (item === 'services') {
      return (
        <div key={item}>
          <p className="pt-2 text-xs uppercase tracking-wide text-green">Services</p>
          {services.map((s) => (
            <Link key={s.slug} to={`/${s.slug}`} className="flex items-center gap-3 py-2 pl-2">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.accent }} />{s.nav}
            </Link>
          ))}
        </div>
      )
    }
    return null
  }

  return (
    <header className="sticky top-0 z-30">
      {/* Top contact bar */}
      <div className={`bg-ink text-xs text-cream ${layout.header.topBar && pathname !== '/' ? '' : 'hidden'}`}>
        <div className="mx-auto flex max-w-[1140px] items-center justify-between gap-4 px-4 py-1.5">
          {site.hours[0] && <span className="hidden items-center gap-1 sm:inline-flex"><Clock size={13} /> {site.hours[0]}</span>}
          <div className="ml-auto flex items-center gap-4">
            {site.phone && <a href={tel} className="inline-flex items-center gap-1 hover:underline"><Phone size={13} /> {site.phone}</a>}
            {site.email && <a href={`mailto:${site.email}`} className="hidden items-center gap-1 hover:underline md:inline-flex"><Mail size={13} /> {site.email}</a>}
          </div>
        </div>
      </div>

      {/* Main menu */}
      <div className="border-b border-sage bg-mist/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1140px] items-center justify-between gap-4 px-4 py-3">
          <Link to="/" aria-label={`${SITE.name} home`}><Logo /></Link>

          <nav aria-label="Main" className="hidden items-center gap-6 text-sm font-semibold lg:flex">
            {layout.header.navOrder.map(desktopMenuItem)}
          </nav>

          <button
            className="rounded-lg p-2 hover:bg-cream lg:hidden"
            aria-label={mobile ? 'Close menu' : 'Open menu'} aria-expanded={mobile}
            onClick={() => setMobile(!mobile)}
          >
            {mobile ? <X /> : <Menu />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobile && (
          <nav aria-label="Mobile" className="border-t border-sage lg:hidden">
            <div className="mx-auto max-w-[1140px] space-y-1 px-4 py-4 font-semibold">
              {layout.header.navOrder.map(mobileMenuItem)}
            </div>
          </nav>
        )}
      </div>
    </header>
  )
}
