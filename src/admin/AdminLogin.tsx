import { useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function AdminLogin() {
  const [params] = useSearchParams()
  const login = () =>
    supabase?.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/admin` },
    })
  return (
    <div className="mx-auto mt-24 max-w-sm text-center text-brand">
      <h1 className="font-display text-2xl font-bold">Staff sign in</h1>
      {params.get('timeout') && (
        <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">You were signed out after a period of inactivity.</p>
      )}
      <button onClick={login} className="mt-6 rounded-md bg-brand px-4 py-2 font-semibold text-white">Continue with Google</button>
    </div>
  )
}
