import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'
import Header from './Header'
import Footer from './Footer'
import { useWaLink } from '../lib/content'

export default function Layout() {
  const { pathname } = useLocation()
  const wa = useWaLink()
  const fullWidthPage = ['/', '/sensory-gym', '/speech-pathology', '/callback', '/about', '/family-guidance', '/contact', '/intake-form'].includes(pathname)
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])

  return (
    <div className="flex min-h-screen flex-col bg-mist font-body text-brand">
      <Header />
      <main id="main" className={`w-full flex-1 ${fullWidthPage ? 'max-w-none px-0 py-0' : 'mx-auto max-w-[1140px] px-4 py-12 md:py-16'}`}><Outlet /></main>
      <Footer />
      {pathname !== '/callback' && (
        <a
          href={wa()}
          aria-label="Message us on WhatsApp"
          className="fixed bottom-4 right-4 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-green text-cream shadow-lg lg:hidden"
        >
          <MessageCircle className="text-orange" />
        </a>
      )}
    </div>
  )
}
