import { useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { SITE } from '../config'
import Seo from '../components/Seo'

export default function AdminLogin() {
  const [params] = useSearchParams()
  const login = () =>
    supabase?.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/admin` },
    })
  return (
    <main id="main" className="mx-auto mt-24 max-w-sm text-center text-brand">
      <Seo title={`Staff sign in | ${SITE.name}`} description={`Staff sign in for ${SITE.name}.`} path="/admin/login" />
      <h1 className="font-display text-2xl font-bold">Staff sign in</h1>
      {params.get('timeout') && (
        <p className="mt-4 rounded-lg border border-sage bg-cream p-3 text-sm text-green">You were signed out after a period of inactivity.</p>
      )}
      <button onClick={login} className="mt-6 rounded-md bg-brand px-4 py-2 font-semibold text-cream">Continue with Google</button>
    </main>
  )
}
