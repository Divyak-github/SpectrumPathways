import { Link, Outlet } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'
import { SITE } from '../config'
import services from '../content.json'

export const waLink = (msg = 'Hi, I would like to enquire about support for my child.') =>
  `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(msg)}`

const SPECTRUM = ['#0e7490', '#0d9488', '#65a30d', '#f59e0b', '#e11d48']

export default function Layout() {
  return (
    <div className="min-h-screen bg-mist font-body text-ink">
      <header className="sticky top-0 z-20 border-b border-ink/10 bg-mist/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold">
            <span aria-hidden className="flex h-5 items-end gap-0.5">
              {SPECTRUM.map((c, i) => (
                <span key={c} style={{ background: c, height: `${40 + i * 15}%` }} className="w-1 rounded-sm" />
              ))}
            </span>
            {SITE.name}
          </Link>
          <nav className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            {services.map((s) => <Link key={s.slug} to={`/${s.slug}`} className="hover:underline">{s.nav}</Link>)}
            <Link to="/intake-form" className="rounded-full border-2 border-brand px-3 py-1 font-semibold text-brand hover:bg-brand hover:text-white">Intake form</Link>
            <a href={waLink()} className="inline-flex items-center gap-1 rounded-full bg-glow px-3 py-1.5 font-semibold">
              <MessageCircle size={16} /> WhatsApp
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10"><Outlet /></main>

      <footer className="mt-16 border-t border-ink/10">
        <div className="flex h-1.5">{SPECTRUM.map((c) => <span key={c} className="flex-1" style={{ background: c }} />)}</div>
        <div className="mx-auto flex max-w-5xl flex-wrap justify-between gap-6 px-4 py-8 text-sm">
          <div>
            <p className="font-display text-lg font-bold">{SITE.name}</p>
            <p className="mt-1 max-w-xs">{SITE.description}</p>
          </div>
          <ul className="space-y-1">
            {services.map((s) => <li key={s.slug}><Link to={`/${s.slug}`} className="hover:underline">{s.nav}</Link></li>)}
          </ul>
        </div>
      </footer>

      <a
        href={waLink()}
        aria-label="Message us on WhatsApp"
        className="fixed bottom-4 right-4 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-glow shadow-lg md:hidden"
      >
        <MessageCircle />
      </a>
    </div>
  )
}
