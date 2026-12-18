import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'
import Header from './Header'
import Footer from './Footer'
import { useWaLink } from '../lib/content'

export default function Layout() {
  const { pathname } = useLocation()
  const wa = useWaLink()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])

  return (
    <div className="flex min-h-screen flex-col bg-mist font-body text-brand">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">
        Skip to content
      </a>
      <Header />
      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 py-10"><Outlet /></main>
      <Footer />
      <a
        href={wa()}
        aria-label="Message us on WhatsApp"
        className="fixed bottom-4 right-4 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-glow shadow-lg lg:hidden"
      >
        <MessageCircle />
      </a>
    </div>
  )
}
