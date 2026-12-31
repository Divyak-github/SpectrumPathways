import { useState, type ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { NavLink, useNavigate } from 'react-router-dom'
import { ClipboardList, ExternalLink, LogOut, MessageSquare, Pencil, type LucideIcon } from 'lucide-react'
import Logo from '../components/Logo'
import { supabase } from '../lib/supabase'
import './admin.css'

type AdminSection = 'enquiries' | 'intake' | 'content'

const links: { id: AdminSection; label: string; href: string; icon: LucideIcon }[] = [
  { id: 'enquiries', label: 'Enquiries', href: '/admin', icon: MessageSquare },
  { id: 'intake', label: 'Intake forms', href: '/admin/intake', icon: ClipboardList },
  { id: 'content', label: 'Site content', href: '/admin/content', icon: Pencil },
]

export default function AdminShell({
  active,
  children,
  beforeNavigate,
}: {
  active: AdminSection
  children: ReactNode
  beforeNavigate?: () => boolean
}) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [signOutError, setSignOutError] = useState('')
  const enquiryCount = useQuery({
    queryKey: ['admin-enquiry-count'],
    queryFn: async () => {
      if (!supabase) throw new Error('Supabase is not configured.')
      const { count, error } = await supabase
        .from('enquiries')
        .select('id', { count: 'exact', head: true })
        .is('called_at', null)
      if (error) throw error
      if (count === null) throw new Error('Could not load the enquiry count.')
      return count
    },
  })

  async function signOut() {
    setSignOutError('')
    if (beforeNavigate && !beforeNavigate()) return
    try {
      if (!supabase) throw new Error('Supabase is not configured.')
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      queryClient.clear()
      navigate('/admin/login')
    } catch (error) {
      setSignOutError(error instanceof Error ? error.message : 'Could not sign out.')
    }
  }

  const countBadge = enquiryCount.isError
    ? <span className="admin-count admin-count-error" aria-label="Enquiry count unavailable" title={enquiryCount.error.message}>!</span>
    : <span className="admin-count" aria-label={`${enquiryCount.data ?? 0} to call`}>{enquiryCount.isLoading ? '…' : enquiryCount.data}</span>

  const guardNavigation = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (beforeNavigate && !beforeNavigate()) event.preventDefault()
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand"><Logo /></div>
        <nav className="admin-primary-nav" aria-label="Admin">
          {links.map(({ id, label, href, icon: Icon }) => (
            <NavLink
              key={id}
              to={href}
              end={id === 'enquiries'}
              aria-current={active === id ? 'page' : undefined}
              className={`admin-nav-link${active === id ? ' is-active' : ''}`}
              onClick={guardNavigation}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{label}</span>
              {id === 'enquiries' && countBadge}
            </NavLink>
          ))}
        </nav>
        {enquiryCount.isError && (
          <p className="admin-count-error-message" role="status">Enquiry count unavailable: {enquiryCount.error.message}</p>
        )}
        <div className="admin-sidebar-footer">
          <a href="/" target="_blank" rel="noreferrer" className="admin-nav-link" onClick={guardNavigation}>
            <ExternalLink size={18} aria-hidden="true" />
            <span>View website</span>
          </a>
          <button type="button" onClick={signOut} className="admin-nav-link admin-signout">
            <LogOut size={18} aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <div className="admin-page">
        <header className="admin-mobile-header">
          <Logo />
          <button type="button" onClick={signOut} className="admin-mobile-signout" aria-label="Sign out">
            <LogOut size={22} aria-hidden="true" />
          </button>
        </header>
        {signOutError && <p className="admin-shell-error" role="alert">Could not sign out: {signOutError}</p>}
        {children}
      </div>

      <nav className="admin-bottom-nav" aria-label="Admin">
        {links.map(({ id, label, href, icon: Icon }) => (
          <NavLink
            key={id}
            to={href}
            end={id === 'enquiries'}
            aria-current={active === id ? 'page' : undefined}
            className={`admin-bottom-link${active === id ? ' is-active' : ''}`}
            onClick={guardNavigation}
          >
            <span className="admin-bottom-icon">
              <Icon size={21} aria-hidden="true" />
              {id === 'enquiries' && countBadge}
            </span>
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
