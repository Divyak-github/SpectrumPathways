import { Link, Outlet } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'
import { SITE } from '../config'
import services from '../content.json'

const navOrder = ['sensory-gym', 'face-massage', 'reflex-integration', 'occupational-therapy']

export const waLink = (msg = 'Hi, I would like to enquire about support for my child.') =>
  `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(msg)}`

export default function Layout() {
  const navServices = [...services].sort((a, b) => navOrder.indexOf(a.slug) - navOrder.indexOf(b.slug))

  return (
    <div className="min-h-screen bg-mist font-body text-ink">
      <header className="border-b border-ink/10">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold">
            <span aria-hidden className="flex h-5 items-end gap-0.5">
              {['#0e7490', '#0d9488', '#65a30d', '#f59e0b', '#e11d48'].map((c, i) => (
                <span key={c} style={{ background: c, height: `${40 + i * 15}%` }} className="w-1 rounded-sm" />
              ))}
            </span>
            {SITE.name}
          </Link>
          <nav className="flex flex-wrap items-center gap-4 text-sm">
            {navServices.map((s) => <Link key={s.slug} to={`/${s.slug}`} className="hover:underline">{s.nav}</Link>)}
            <a href={waLink()} className="inline-flex items-center gap-1 rounded-full bg-glow px-3 py-1.5 font-semibold">
              <MessageCircle size={16} /> WhatsApp
            </a>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-10"><Outlet /></main>
    </div>
  )
}
