import { supabase } from '../lib/supabase'

export default function AdminLogin() {
  const login = () =>
    supabase?.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/admin` },
    })
  return (
    <div className="mx-auto mt-24 max-w-sm text-center">
      <h1 className="font-display text-2xl font-bold">Staff sign in</h1>
      <button onClick={login} className="mt-6 rounded-md bg-brand px-4 py-2 font-semibold text-white">Continue with Google</button>
    </div>
  )
}
