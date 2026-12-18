import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

// sessionStorage: a staff login ends when the browser tab is closed (it is not kept on disk).
// null when env vars are missing, so the public site still renders locally.
export const supabase =
  url && key
    ? createClient(url, key, { auth: { storage: window.sessionStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } })
    : null
