import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'
import Header from './Header'
import Footer from './Footer'
import { useContent, useWaLink } from '../lib/content'

export default function Layout() {
  const { pathname } = useLocation()
  const { site } = useContent()
  const wa = useWaLink()
  const fullWidthPage = pathname === '/blog' || pathname.startsWith('/blog/') || ['/', '/sensory-gym', '/speech-pathology', '/callback', '/about', '/careers', '/family-guidance', '/contact', '/intake-form'].includes(pathname)
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])

  return (
    <div className="flex min-h-screen flex-col bg-mist font-body text-brand">
      <Header />
      <main id="main" className={`w-full flex-1 ${fullWidthPage ? 'max-w-none px-0 py-0' : 'mx-auto max-w-[1140px] px-4 py-12 md:py-16'}`}><Outlet /></main>
      <Footer />
      {site.whatsapp && (
        <a
          href={wa()}
          aria-label="Message us on WhatsApp"
          className="fixed bottom-4 right-4 z-30 flex min-h-14 items-center justify-center gap-2 rounded-full bg-green px-5 font-semibold text-cream shadow-lg"
        >
          <MessageCircle className="text-orange" />
          WhatsApp
        </a>
      )}
    </div>
  )
}
