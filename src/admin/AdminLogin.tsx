import { useSearchParams } from 'react-router-dom'
import { LogIn } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { SITE } from '../config'
import Seo from '../components/Seo'
import Logo from '../components/Logo'
import './admin.css'

export default function AdminLogin() {
  const [params] = useSearchParams()
  const login = () =>
    supabase?.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/admin` },
    })
  return (
    <main id="main" className="admin-login-page">
      <Seo title={`Staff sign in | ${SITE.name}`} description={`Staff sign in for ${SITE.name}.`} path="/admin/login" />
      <div className="admin-login-sun" aria-hidden="true"><img src="/images/sun.svg" alt="" /></div>
      <div className="admin-login-hills" aria-hidden="true" />
      <div className="admin-login-road" aria-hidden="true"><img className="admin-login-car" src="/images/toy-car.svg" alt="" /></div>
      <section className="admin-login-card" aria-labelledby="admin-login-title">
        <div className="admin-login-brand"><Logo /></div>
        <h1 id="admin-login-title">Welcome back</h1>
        <p>Sign in to see your enquiries and update your website.</p>
        {params.get('timeout') && (
          <p className="admin-login-timeout" role="status">You were signed out after a period of inactivity.</p>
        )}
        <button onClick={login} className="admin-login-button"><LogIn size={18} aria-hidden="true" /> Continue with Google</button>
        <p className="admin-login-staff-note">For Spectrum Pathways staff only.</p>
      </section>
    </main>
  )
}
